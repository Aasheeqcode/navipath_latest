import cv2
import numpy as np

# --- CONFIGURATION VARIABLES ---
# 1. Real world width of the object (in cm)
# Average human face width is roughly 14-15cm
KNOWN_OBJ_WIDTH = 14.0 

# 2. Camera Field of View (in degrees)
# Most webcams are around 60 to 65 degrees. Adjust if known.
CAMERA_FOV = 65.0 

# 3. Reference parameters for Focal Length
# ideally, you measure this yourself.
# (pixel_width * distance) / known_width
# For a standard 720p webcam, 600-800 is a common focal length estimate.
FOCAL_LENGTH = 600.0 

def calculate_angle(object_center_x, frame_width, fov):
    """
    Calculates the angle of the object relative to the camera center.
    """
    # Find the center of the image
    image_center_x = frame_width / 2
    
    # Calculate how far the object is from the center (offset)
    offset = object_center_x - image_center_x
    
    # Normalize the offset (-1 to 1)
    # If offset is -image_center_x, it's at the far left edge (-1)
    normalized_offset = offset / image_center_x
    
    # map to angle
    angle = normalized_offset * (fov / 2)
    return angle

def main():
    # Initialize Camera (0 is usually the default webcam)
    cap = cv2.VideoCapture(0)
    
    # Check if camera opened successfully
    if not cap.isOpened():
        print("Error: Could not open video stream.")
        return

    # Load Face Detector (Haar Cascade is fast for CPU)
    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

    print("Press 'q' to quit.")

    while True:
        # 1. Capture frame-by-frame
        ret, frame = cap.read()
        if not ret:
            break

        # Get frame dimensions
        height, width, _ = frame.shape
        center_x_frame = width // 2

        # Convert to grayscale for detection
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # 2. Detect Object (Faces)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))

        # Draw a center line for reference
        cv2.line(frame, (center_x_frame, 0), (center_x_frame, height), (255, 255, 255), 1)

        for (x, y, w, h) in faces:
            # --- CALCULATIONS ---
            
            # A. Calculate Distance
            # distance = (RealWidth * FocalLength) / ApparentPixelWidth
            distance_cm = (KNOWN_OBJ_WIDTH * FOCAL_LENGTH) / w

            # B. Calculate Direction & Angle
            face_center_x = x + (w // 2)
            angle = calculate_angle(face_center_x, width, CAMERA_FOV)

            # Determine text direction
            if angle < -5:
                dir_text = f"Left ({abs(int(angle))} deg)"
            elif angle > 5:
                dir_text = f"Right ({int(angle)} deg)"
            else:
                dir_text = "Center"

            # --- VISUALIZATION ---
            
            # Draw Box
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
            
            # Draw Center Point of Face
            cv2.circle(frame, (face_center_x, y + h//2), 5, (0, 0, 255), -1)
            
            # Draw Connection Line to Center (Visualizing direction)
            cv2.line(frame, (center_x_frame, y + h//2), (face_center_x, y + h//2), (0, 255, 255), 1)

            # Display Data
            label_dist = f"Dist: {int(distance_cm)}cm"
            label_dir = f"Dir: {dir_text}"
            
            cv2.putText(frame, label_dist, (x, y - 25), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
            cv2.putText(frame, label_dir, (x, y - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        # 3. Display the resulting frame
        cv2.imshow('Distance and Direction', frame)

        # Quit on 'q' key
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    # Clean up
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()