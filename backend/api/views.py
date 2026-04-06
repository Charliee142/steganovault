"""
SteganoVault API Views
========================
REST API endpoints for steganography operations.

Endpoints:
    POST /api/encode  - Embed encrypted message into image
    POST /api/decode  - Extract and decrypt message from image
    GET  /api/health  - Health check
"""

import io
import base64
import logging

from django.http import HttpResponse
from rest_framework.decorators import api_view, parser_classes, throttle_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from rest_framework.throttling import AnonRateThrottle

from .steganography import encode_image, decode_image

logger = logging.getLogger(__name__)


class EncodingRateThrottle(AnonRateThrottle):
    """Custom throttle: 30 encode operations per hour per IP."""
    rate = '30/hour'


class DecodingRateThrottle(AnonRateThrottle):
    """Custom throttle: 60 decode operations per hour per IP."""
    rate = '60/hour'


def _validate_image_file(image_file) -> None:
    """
    Validate uploaded file: type, size, and extension.

    Raises:
        ValueError: With a user-friendly error message
    """
    # Check file size (max 10 MB)
    MAX_SIZE = 10 * 1024 * 1024
    if image_file.size > MAX_SIZE:
        raise ValueError(
            f"Image file is too large ({image_file.size // (1024*1024)} MB). "
            "Maximum allowed size is 10 MB."
        )

    # Check content type
    allowed_types = ['image/png', 'image/jpeg', 'image/jpg']
    if image_file.content_type not in allowed_types:
        raise ValueError(
            f"Unsupported file type: {image_file.content_type}. "
            "Please upload a PNG or JPEG image."
        )


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def encode_view(request):
    """
    POST /api/encode

    Embeds an encrypted secret message into an uploaded image using LSB steganography.

    Request (multipart/form-data):
        image    (file)   - PNG or JPEG image to encode into
        message  (string) - The secret message to hide
        password (string) - Password for encryption (min 4 chars)

    Response (200):
        {
            "success": true,
            "message": "Message encoded successfully",
            "filename": "steganovault_encoded.png",
            "image_data": "<base64-encoded PNG>",
            "metadata": {
                "original_size": "800x600",
                "payload_bytes": 128,
                "capacity_bytes": 1024,
                "message_length": 42
            }
        }

    Response (400/422/500):
        { "success": false, "error": "<description>" }
    """
    # ── Validate required fields ──
    image_file = request.FILES.get('image')
    message = request.data.get('message', '').strip()
    password = request.data.get('password', '').strip()

    if not image_file:
        return Response(
            {'success': False, 'error': 'No image file provided.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    if not message:
        return Response(
            {'success': False, 'error': 'Secret message is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    if not password:
        return Response(
            {'success': False, 'error': 'Password is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    if len(password) < 4:
        return Response(
            {'success': False, 'error': 'Password must be at least 4 characters long.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # ── Validate image file ──
    try:
        _validate_image_file(image_file)
    except ValueError as e:
        return Response(
            {'success': False, 'error': str(e)},
            status=status.HTTP_422_UNPROCESSABLE_ENTITY
        )

    # ── Perform steganography ──
    try:
        output_buffer, metadata = encode_image(image_file, message, password)

        # Encode PNG as base64 for JSON transport
        image_b64 = base64.b64encode(output_buffer.getvalue()).decode('utf-8')

        logger.info(
            f"Encode success: {metadata['original_size']} image, "
            f"{metadata['message_length']} chars, "
            f"{metadata['payload_bytes']} payload bytes"
        )

        return Response({
            'success': True,
            'message': 'Your secret message has been successfully hidden in the image.',
            'filename': 'steganovault_encoded.png',
            'image_data': image_b64,
            'metadata': metadata,
        }, status=status.HTTP_200_OK)

    except ValueError as e:
        # User-facing validation errors from steganography engine
        return Response(
            {'success': False, 'error': str(e)},
            status=status.HTTP_422_UNPROCESSABLE_ENTITY
        )
    except Exception as e:
        logger.error(f"Encode error: {str(e)}", exc_info=True)
        return Response(
            {'success': False, 'error': 'An unexpected error occurred during encoding.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def decode_view(request):
    """
    POST /api/decode

    Extracts and decrypts a hidden message from an LSB-encoded image.

    Request (multipart/form-data):
        image    (file)   - PNG image with hidden message
        password (string) - Password used during encoding

    Response (200):
        {
            "success": true,
            "message": "<decrypted plaintext>",
            "char_count": 42
        }

    Response (400/422/500):
        { "success": false, "error": "<description>" }
    """
    # ── Validate required fields ──
    image_file = request.FILES.get('image')
    password = request.data.get('password', '').strip()

    if not image_file:
        return Response(
            {'success': False, 'error': 'No image file provided.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    if not password:
        return Response(
            {'success': False, 'error': 'Password is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # ── Validate image ──
    # For decode, we primarily accept PNG (lossless)
    MAX_SIZE = 10 * 1024 * 1024
    if image_file.size > MAX_SIZE:
        return Response(
            {'success': False, 'error': 'File too large. Maximum 10 MB.'},
            status=status.HTTP_422_UNPROCESSABLE_ENTITY
        )

    # ── Perform extraction and decryption ──
    try:
        secret_message = decode_image(image_file, password)

        logger.info(f"Decode success: {len(secret_message)} chars recovered")

        return Response({
            'success': True,
            'message': secret_message,
            'char_count': len(secret_message),
        }, status=status.HTTP_200_OK)

    except ValueError as e:
        return Response(
            {'success': False, 'error': str(e)},
            status=status.HTTP_422_UNPROCESSABLE_ENTITY
        )
    except Exception as e:
        logger.error(f"Decode error: {str(e)}", exc_info=True)
        return Response(
            {'success': False, 'error': 'An unexpected error occurred during decoding.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def health_check(request):
    """GET /api/health - Service health check."""
    return Response({
        'status': 'operational',
        'service': 'SteganoVault API',
        'version': '1.0.0',
    })
