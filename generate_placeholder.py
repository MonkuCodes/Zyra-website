from PIL import Image, ImageDraw, ImageFont
import os

def create_placeholder():
    # Create a new image with a dark background
    width, height = 800, 600
    color = (20, 20, 20)
    img = Image.new('RGB', (width, height), color)
    
    d = ImageDraw.Draw(img)
    
    # Draw a green border
    d.rectangle([10, 10, width-10, height-10], outline=(57, 255, 20), width=5)
    
    # Draw text
    text = "POSTER PLACEHOLDER"
    try:
        # Try to use a default font
        font = ImageFont.truetype("arial.ttf", 40)
    except IOError:
        font = ImageFont.load_default()

    # Calculate text position (basic centering)
    # text_width = d.textlength(text, font=font) # generic
    # x = (width - text_width) / 2
    # y = height / 2
    
    d.text((width/2, height/2), text, fill=(57, 255, 20), anchor="mm", font=font)
    d.text((width/2, height/2 + 50), "Please replace this image", fill=(255, 255, 255), anchor="mm", font=font)

    # Ensure assets directory exists
    output_dir = "assets"
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    output_path = os.path.join(output_dir, "agentic_ai_final.jpg")
    img.save(output_path)
    print(f"Created placeholder at {output_path}")

if __name__ == "__main__":
    try:
        create_placeholder()
    except ImportError:
        print("PIL not found, creating simple PPM file")
        # Fallback if PIL is not installed
        width, height = 800, 600
        with open("assets/poster_collage.ppm", "w") as f:
            f.write(f"P3\n{width} {height}\n255\n")
            for y in range(height):
                for x in range(width):
                    if x < 10 or x > width-10 or y < 10 or y > height-10:
                         f.write("57 255 20 ") # Green border
                    else:
                         f.write("20 20 20 ") # Dark bg
                    f.write("\n")
        print("Created PPM placeholder. Note: Browsers might not support PPM.")
