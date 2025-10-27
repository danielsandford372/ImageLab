#!/bin/bash
# ImageLab API Examples - Part of LabKit Tech Stack
# This script demonstrates how to use all ImageLab endpoints

BASE_URL="http://localhost:3000/api/v1"
TEST_IMAGE="test-image.jpg"

echo "======================================"
echo "   ImageLab API Examples"
echo "   Part of LabKit Tech Stack"
echo "======================================"
echo ""

# Check if test image exists
if [ ! -f "$TEST_IMAGE" ]; then
    echo "⚠️  Warning: $TEST_IMAGE not found. Please provide a test image."
    echo "   You can download one or use your own image."
    exit 1
fi

# 1. Health Check
echo "1️⃣  Health Check"
echo "   GET $BASE_URL/health"
curl -s "$BASE_URL/health" | jq '.'
echo ""
echo ""

# 2. Resize Image
echo "2️⃣  Resize Image (800x600, cover fit, WebP format)"
echo "   POST $BASE_URL/resize"
curl -X POST "$BASE_URL/resize" \
  -F "image=@$TEST_IMAGE" \
  -F "width=800" \
  -F "height=600" \
  -F "fit=cover" \
  -F "format=webp" \
  -F "quality=85" \
  --output "output/resized.webp" \
  --silent
echo "   ✅ Saved to output/resized.webp"
echo ""

# 3. Crop Image (Center Crop)
echo "3️⃣  Crop Image (Center crop 500x500)"
echo "   POST $BASE_URL/crop"
curl -X POST "$BASE_URL/crop" \
  -F "image=@$TEST_IMAGE" \
  -F "width=500" \
  -F "height=500" \
  -F "centerCrop=true" \
  --output "output/cropped.jpg" \
  --silent
echo "   ✅ Saved to output/cropped.jpg"
echo ""

# 4. Smart Crop
echo "4️⃣  Smart Crop (Content-aware 800x600)"
echo "   POST $BASE_URL/crop"
curl -X POST "$BASE_URL/crop" \
  -F "image=@$TEST_IMAGE" \
  -F "width=800" \
  -F "height=600" \
  -F "smartCrop=true" \
  --output "output/smart-cropped.jpg" \
  --silent
echo "   ✅ Saved to output/smart-cropped.jpg"
echo ""

# 5. Convert Format
echo "5️⃣  Convert Format (JPEG to AVIF)"
echo "   POST $BASE_URL/convert"
curl -X POST "$BASE_URL/convert" \
  -F "image=@$TEST_IMAGE" \
  -F "format=avif" \
  -F "quality=80" \
  --output "output/converted.avif" \
  --silent
echo "   ✅ Saved to output/converted.avif"
echo ""

# 6. Extract Colors
echo "6️⃣  Extract Colors (Color palette)"
echo "   POST $BASE_URL/colors"
curl -X POST "$BASE_URL/colors" \
  -F "image=@$TEST_IMAGE" \
  -s | jq '.'
echo ""

# 7. Add Watermark
echo "7️⃣  Add Watermark (Bottom-right corner)"
echo "   POST $BASE_URL/watermark"
curl -X POST "$BASE_URL/watermark" \
  -F "image=@$TEST_IMAGE" \
  -F "text=© 2024 LabKit" \
  -F "position=bottom-right" \
  -F "opacity=0.7" \
  -F "fontSize=32" \
  -F "fontColor=white" \
  --output "output/watermarked.jpg" \
  --silent
echo "   ✅ Saved to output/watermarked.jpg"
echo ""

# 8. Compress Image
echo "8️⃣  Compress Image (Quality 70%, progressive)"
echo "   POST $BASE_URL/compress"
curl -X POST "$BASE_URL/compress" \
  -F "image=@$TEST_IMAGE" \
  -F "quality=70" \
  -F "progressive=true" \
  --output "output/compressed.jpg" \
  --silent
echo "   ✅ Saved to output/compressed.jpg"
echo ""

# 9. Generate Thumbnails
echo "9️⃣  Generate Thumbnails (Multiple sizes)"
echo "   POST $BASE_URL/thumbnails"
curl -X POST "$BASE_URL/thumbnails" \
  -F "image=@$TEST_IMAGE" \
  -F 'sizes=[{"width":150,"height":150,"name":"small"},{"width":300,"height":300,"name":"medium"},{"width":600,"height":600,"name":"large"}]' \
  -F "format=webp" \
  -s | jq '.data | length' | xargs -I {} echo "   ✅ Generated {} thumbnails"
echo ""

# 10. Get Metadata
echo "🔟 Get Metadata (Image information)"
echo "   POST $BASE_URL/metadata"
curl -X POST "$BASE_URL/metadata" \
  -F "image=@$TEST_IMAGE" \
  -s | jq '.'
echo ""

# 11. Blur Entire Image
echo "1️⃣1️⃣  Blur Image (Entire image, sigma=20)"
echo "   POST $BASE_URL/blur"
curl -X POST "$BASE_URL/blur" \
  -F "image=@$TEST_IMAGE" \
  -F "sigma=20" \
  --output "output/blurred.jpg" \
  --silent
echo "   ✅ Saved to output/blurred.jpg"
echo ""

# 12. Blur Specific Region
echo "1️⃣2️⃣  Blur Region (Partial blur for redaction)"
echo "   POST $BASE_URL/blur"
curl -X POST "$BASE_URL/blur" \
  -F "image=@$TEST_IMAGE" \
  -F "x=200" \
  -F "y=200" \
  -F "width=300" \
  -F "height=300" \
  -F "sigma=30" \
  --output "output/redacted.jpg" \
  --silent
echo "   ✅ Saved to output/redacted.jpg"
echo ""

echo "======================================"
echo "   All examples completed!"
echo "   Check the output/ directory"
echo "======================================"
