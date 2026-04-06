"""
SteganoVault Steganography Engine
===================================
Implements LSB (Least Significant Bit) steganography with:
- SHA-256 password hashing
- Fernet symmetric encryption (AES-128-CBC + HMAC-SHA256)
- Pixel-level bit manipulation using Pillow

Architecture:
    Password → SHA-256 hash → Fernet key → Encrypt message → Embed in LSBs
"""

import hashlib
import base64
import struct
from io import BytesIO
from typing import Tuple

from PIL import Image
from cryptography.fernet import Fernet, InvalidToken


# ─── Crypto Utilities ────────────────────────────────────────────────────────

def derive_fernet_key(password: str) -> bytes:
    """
    Derive a URL-safe base64-encoded 32-byte Fernet key from a password
    using SHA-256 hashing. Fernet requires exactly this format.

    Args:
        password: Plain-text password from user input

    Returns:
        32-byte Fernet-compatible key (base64url encoded)
    """
    sha256_hash = hashlib.sha256(password.encode('utf-8')).digest()
    return base64.urlsafe_b64encode(sha256_hash)


def encrypt_message(message: str, password: str) -> bytes:
    """
    Encrypt a plaintext message using Fernet (AES-128-CBC + HMAC-SHA256).

    Args:
        message: The secret message to encrypt
        password: User-provided password

    Returns:
        Encrypted bytes (includes HMAC signature for integrity verification)
    """
    key = derive_fernet_key(password)
    fernet = Fernet(key)
    return fernet.encrypt(message.encode('utf-8'))


def decrypt_message(encrypted_bytes: bytes, password: str) -> str:
    """
    Decrypt a Fernet-encrypted message using the derived key.

    Args:
        encrypted_bytes: The raw encrypted bytes from the image
        password: User-provided password

    Returns:
        Decrypted plaintext message

    Raises:
        InvalidToken: If password is wrong or data is corrupted
    """
    key = derive_fernet_key(password)
    fernet = Fernet(key)
    decrypted = fernet.decrypt(encrypted_bytes)
    return decrypted.decode('utf-8')


# ─── LSB Engine ───────────────────────────────────────────────────────────────

def _bytes_to_bits(data: bytes) -> list:
    """Convert bytes to a flat list of individual bits (MSB first)."""
    bits = []
    for byte in data:
        for i in range(7, -1, -1):
            bits.append((byte >> i) & 1)
    return bits


def _bits_to_bytes(bits: list) -> bytes:
    """Convert a flat list of bits back into bytes."""
    byte_array = bytearray()
    for i in range(0, len(bits), 8):
        byte_chunk = bits[i:i+8]
        if len(byte_chunk) < 8:
            break
        byte_val = 0
        for bit in byte_chunk:
            byte_val = (byte_val << 1) | bit
        byte_array.append(byte_val)
    return bytes(byte_array)


def _image_capacity(image: Image.Image) -> int:
    """
    Calculate maximum bytes that can be hidden in an image.
    Uses RGB channels only (3 bits per pixel, 1 per channel).
    Reserves 4 bytes (32 bits) for the length header.

    Args:
        image: PIL Image object

    Returns:
        Maximum number of bytes that can be embedded
    """
    width, height = image.size
    # 3 channels (R, G, B), 1 LSB each → 3 bits per pixel → floor(3*pixels/8) bytes
    total_bits = width * height * 3
    total_bytes = total_bits // 8
    return total_bytes - 4  # Reserve 4 bytes for length prefix


def embed_message(image: Image.Image, payload: bytes) -> Image.Image:
    """
    Embed arbitrary bytes into an image using LSB steganography.

    Protocol:
        - First 32 bits: length of payload (big-endian uint32)
        - Remaining bits: payload data
        - Modified pixels: only LSB of R, G, B channels altered

    Args:
        image: Source PIL Image (will be converted to RGB)
        payload: Encrypted bytes to embed

    Returns:
        New PIL Image with payload embedded (PNG format safe)

    Raises:
        ValueError: If payload is too large for the image
    """
    img = image.convert('RGB')
    capacity = _image_capacity(img)

    if len(payload) > capacity:
        raise ValueError(
            f"Message too large: image can hold {capacity} bytes, "
            f"but payload is {len(payload)} bytes. Use a larger image."
        )

    # Prepend 4-byte big-endian length header
    header = struct.pack('>I', len(payload))
    full_data = header + payload
    bits = _bytes_to_bits(full_data)

    pixels = list(img.getdata())
    new_pixels = []
    bit_index = 0

    for pixel in pixels:
        r, g, b = pixel[0], pixel[1], pixel[2]

        if bit_index < len(bits):
            r = (r & 0xFE) | bits[bit_index]
            bit_index += 1
        if bit_index < len(bits):
            g = (g & 0xFE) | bits[bit_index]
            bit_index += 1
        if bit_index < len(bits):
            b = (b & 0xFE) | bits[bit_index]
            bit_index += 1

        new_pixels.append((r, g, b))

    result = Image.new('RGB', img.size)
    result.putdata(new_pixels)
    return result


def extract_message(image: Image.Image) -> bytes:
    """
    Extract hidden bytes from an LSB-encoded image.

    Reads the 4-byte length header first, then extracts exactly
    that many bytes from the remaining LSBs.

    Args:
        image: PIL Image with embedded payload

    Returns:
        Raw payload bytes (still encrypted)

    Raises:
        ValueError: If no valid data found or image is too small
    """
    img = image.convert('RGB')
    pixels = list(img.getdata())
    bits = []

    for pixel in pixels:
        r, g, b = pixel[0], pixel[1], pixel[2]
        bits.append(r & 1)
        bits.append(g & 1)
        bits.append(b & 1)

    # Read first 32 bits → 4 bytes → payload length
    if len(bits) < 32:
        raise ValueError("Image is too small to contain any hidden data.")

    header_bits = bits[:32]
    length_bytes = _bits_to_bytes(header_bits)
    payload_length = struct.unpack('>I', length_bytes)[0]

    # Sanity check
    max_possible = (len(bits) - 32) // 8
    if payload_length == 0 or payload_length > max_possible:
        raise ValueError(
            "No hidden message found in this image, or the image was not "
            "encoded with SteganoVault."
        )

    # Extract payload bits
    payload_bits = bits[32: 32 + payload_length * 8]
    return _bits_to_bytes(payload_bits)


# ─── Public API ───────────────────────────────────────────────────────────────

def encode_image(image_file, message: str, password: str) -> Tuple[BytesIO, dict]:
    """
    Full encode pipeline: validate → encrypt → embed → return PNG bytes.

    Args:
        image_file: Django InMemoryUploadedFile or file-like object
        message: Plaintext secret message
        password: User password for encryption

    Returns:
        Tuple of (PNG BytesIO buffer, metadata dict)

    Raises:
        ValueError: On validation or capacity errors
    """
    if not message.strip():
        raise ValueError("Message cannot be empty.")
    if not password.strip():
        raise ValueError("Password cannot be empty.")
    if len(message) > 10000:
        raise ValueError("Message is too long. Maximum 10,000 characters.")

    # Open and validate image
    try:
        img = Image.open(image_file)
    except Exception:
        raise ValueError("Could not open image. Please upload a valid PNG or JPG file.")

    if img.format not in ('PNG', 'JPEG', 'JPG', None):
        # Allow None for in-memory files
        pass

    # Encrypt the message
    encrypted_payload = encrypt_message(message, password)

    # Embed into image
    result_image = embed_message(img, encrypted_payload)

    # Save as PNG (lossless — required to preserve LSB data)
    output_buffer = BytesIO()
    result_image.save(output_buffer, format='PNG', optimize=False)
    output_buffer.seek(0)

    metadata = {
        'original_size': f"{img.size[0]}x{img.size[1]}",
        'payload_bytes': len(encrypted_payload),
        'capacity_bytes': _image_capacity(img.convert('RGB')),
        'message_length': len(message),
    }

    return output_buffer, metadata


def decode_image(image_file, password: str) -> str:
    """
    Full decode pipeline: extract LSBs → decrypt → return plaintext.

    Args:
        image_file: Django InMemoryUploadedFile or file-like object
        password: User password for decryption

    Returns:
        Decrypted plaintext message

    Raises:
        ValueError: If no message found, wrong password, or corrupted data
    """
    if not password.strip():
        raise ValueError("Password cannot be empty.")

    try:
        img = Image.open(image_file)
    except Exception:
        raise ValueError("Could not open image. Please upload a valid PNG file.")

    # Extract encrypted payload
    encrypted_payload = extract_message(img)

    # Decrypt with password
    try:
        message = decrypt_message(encrypted_payload, password)
    except InvalidToken:
        raise ValueError(
            "Incorrect password or the message has been tampered with. "
            "Please verify your password and try again."
        )
    except Exception as e:
        raise ValueError(f"Decryption failed: {str(e)}")

    return message
