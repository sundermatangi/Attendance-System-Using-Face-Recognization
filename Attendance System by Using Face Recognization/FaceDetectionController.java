package controllers;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.nio.IntBuffer;

import org.bytedeco.javacpp.DoublePointer;
import org.bytedeco.javacpp.IntPointer;
import org.bytedeco.opencv.opencv_core.Mat;
import org.bytedeco.opencv.opencv_core.MatVector;
import org.bytedeco.opencv.opencv_core.Rect;
import org.bytedeco.opencv.opencv_core.RectVector;
import org.bytedeco.opencv.opencv_core.Size;
import org.bytedeco.opencv.global.opencv_core;
import static org.bytedeco.opencv.global.opencv_imgcodecs.imread;
import static org.bytedeco.opencv.global.opencv_imgcodecs.imwrite;
import static org.bytedeco.opencv.global.opencv_imgproc.COLOR_BGR2GRAY;
import static org.bytedeco.opencv.global.opencv_imgproc.resize;
import static org.bytedeco.opencv.global.opencv_imgproc.cvtColor;
import org.bytedeco.opencv.opencv_objdetect.CascadeClassifier;
import org.bytedeco.opencv.opencv_face.LBPHFaceRecognizer;

/**
 * FaceDetectionController (JavaCV / LBPH)
 * - Replaces previous simulated recognizer with a JavaCV LBPH-based recognizer.
 * - Requires JavaCV (bytedeco) on the classpath and the Haar cascade XML available at
 *   `data/faces/haarcascade_frontalface_default.xml` (or edit CASCADE_FILE path).
 * Notes:
 * - This class keeps the same public API used by the rest of the app: `registerFaceData` and
 *   `recognizeFace` so frontend/server handlers do not need to change.
 */
public class FaceDetectionController {

    private static final String FACE_DATA_DIR = "data/faces/";
    private static final String MODEL_FILE = FACE_DATA_DIR + "lbph_model.yml";
    private static final String CASCADE_FILE = FACE_DATA_DIR + "haarcascade_frontalface_default.xml";
    private static final int FACE_WIDTH = 200;
    private static final int FACE_HEIGHT = 200;
    private static final double RECOGNITION_THRESHOLD = 70.0; // lower is better for LBPH

    static {
        File dir = new File(FACE_DATA_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
        }
    }

    /**
     * Register face image for a user: detect face(s), save cropped face images and re-train LBPH model.
     */
    public FaceResponse registerFaceData(int userId, String base64ImageData) {
        if (userId <= 0) return new FaceResponse(false, "Invalid user ID");
        if (base64ImageData == null || base64ImageData.trim().isEmpty()) return new FaceResponse(false, "No face image provided");

        try {
            String[] parts = base64ImageData.split(",");
            String imageData = parts.length > 1 ? parts[1] : parts[0];
            byte[] imageBytes = Base64.getDecoder().decode(imageData);

            // temp file
            String tmpFile = FACE_DATA_DIR + "upload_" + System.currentTimeMillis() + ".jpg";
            try (FileOutputStream fos = new FileOutputStream(tmpFile)) {
                fos.write(imageBytes);
            }

            // Load image
            Mat image = imread(tmpFile);
            if (image == null || image.empty()) {
                new File(tmpFile).delete();
                return new FaceResponse(false, "Uploaded image could not be read");
            }

            // Load cascade
            CascadeClassifier detector = new CascadeClassifier(CASCADE_FILE);
            if (detector.empty()) {
                System.err.println("[FaceDetectionController] Haar cascade not found or failed to load: " + CASCADE_FILE);
                // keep uploaded file for inspection
                return new FaceResponse(false, "Cascade classifier not found. Place haarcascade_frontalface_default.xml in data/faces/");
            }

            // detect faces
            RectVector faces = new RectVector();
            detector.detectMultiScale(image, faces);
            if (faces.size() == 0) {
                new File(tmpFile).delete();
                return new FaceResponse(false, "No face detected in the image");
            }

            // Save each detected face crop into user's folder
            File userDir = new File(FACE_DATA_DIR + "user_" + userId + "/");
            if (!userDir.exists()) userDir.mkdirs();

            for (int i = 0; i < faces.size(); i++) {
                Rect r = faces.get(i);
                Mat face = new Mat(image, r);
                Mat gray = new Mat();
                cvtColor(face, gray, COLOR_BGR2GRAY);
                Mat resized = new Mat();
                resize(gray, resized, new Size(FACE_WIDTH, FACE_HEIGHT));

                String outPath = userDir.getAbsolutePath() + File.separator + "face_" + System.currentTimeMillis() + "_" + i + ".png";
                imwrite(outPath, resized);
            }

            // cleanup temp upload
            new File(tmpFile).delete();

            // re-train model from saved faces
            boolean trained = trainRecognizer();
            if (!trained) return new FaceResponse(false, "Failed to train recognizer after saving face");

            System.out.println("✓ Face(s) registered for user " + userId);
            return new FaceResponse(true, "Face data registered and model updated");

        } catch (IOException e) {
            e.printStackTrace();
            return new FaceResponse(false, "I/O error: " + e.getMessage());
        } catch (Exception ex) {
            ex.printStackTrace();
            return new FaceResponse(false, "Unexpected error: " + ex.getMessage());
        }
    }

    /**
     * Recognize face from an uploaded image (base64). Returns userId and confidence.
     */
    public RecognitionResult recognizeFace(String base64ImageData) {
        if (base64ImageData == null || base64ImageData.trim().isEmpty()) return new RecognitionResult(false, "No image provided", -1, 0.0);

        try {
            if (!(new File(MODEL_FILE)).exists()) {
                return new RecognitionResult(false, "Model not trained yet", -1, 0.0);
            }

            String[] parts = base64ImageData.split(",");
            String imageData = parts.length > 1 ? parts[1] : parts[0];
            byte[] imageBytes = Base64.getDecoder().decode(imageData);

            String tmpFile = FACE_DATA_DIR + "verify_" + System.currentTimeMillis() + ".jpg";
            try (FileOutputStream fos = new FileOutputStream(tmpFile)) {
                fos.write(imageBytes);
            }

            Mat image = imread(tmpFile);
            new File(tmpFile).delete();
            if (image == null || image.empty()) return new RecognitionResult(false, "Uploaded image could not be read", -1, 0.0);

            CascadeClassifier detector = new CascadeClassifier(CASCADE_FILE);
            if (detector.empty()) return new RecognitionResult(false, "Cascade classifier missing", -1, 0.0);

            RectVector faces = new RectVector();
            detector.detectMultiScale(image, faces);
            if (faces.size() == 0) return new RecognitionResult(false, "No face detected", -1, 0.0);

            // load recognizer
            LBPHFaceRecognizer recognizer = LBPHFaceRecognizer.create();
            recognizer.read(MODEL_FILE);

            // For simplicity handle first detected face
            Rect r = faces.get(0);
            Mat face = new Mat(image, r);
            Mat gray = new Mat();
            cvtColor(face, gray, COLOR_BGR2GRAY);
            Mat resized = new Mat();
            resize(gray, resized, new Size(FACE_WIDTH, FACE_HEIGHT));

            IntPointer labelPtr = new IntPointer(1);
            DoublePointer confidencePtr = new DoublePointer(1);
            recognizer.predict(resized, labelPtr, confidencePtr);

            int predicted = labelPtr.get(0);
            double confidence = confidencePtr.get(0);

            // LBPH: lower confidence = better match
            boolean match = confidence < RECOGNITION_THRESHOLD;
            if (match) {
                return new RecognitionResult(true, "Face recognized", predicted, confidence);
            } else {
                return new RecognitionResult(false, "No matching face (confidence: " + confidence + ")", -1, confidence);
            }

        } catch (IllegalArgumentException e) {
            e.printStackTrace();
            return new RecognitionResult(false, "Invalid image data", -1, 0.0);
        } catch (Exception e) {
            e.printStackTrace();
            return new RecognitionResult(false, "Recognition error: " + e.getMessage(), -1, 0.0);
        }
    }

    /**
     * Train recognizer from all face images saved under `data/faces/user_<id>/`.
     */
    private boolean trainRecognizer() {
        try {
            File base = new File(FACE_DATA_DIR);
            List<File> faceFiles = new ArrayList<>();
            // gather files recursively
            File[] children = base.listFiles();
            if (children == null) return false;
            for (File f : children) {
                if (f.isDirectory()) {
                    File[] userFaces = f.listFiles();
                    if (userFaces == null) continue;
                    for (File uf : userFaces) {
                        if (uf.isFile()) faceFiles.add(uf);
                    }
                }
            }

            if (faceFiles.isEmpty()) return false;

            // build MatVector and labels
            MatVector images = new MatVector(faceFiles.size());
            int[] labelsArr = new int[faceFiles.size()];

            for (int i = 0; i < faceFiles.size(); i++) {
                File f = faceFiles.get(i);
                String name = f.getName();
                // assume parent dir is user_<id>
                String parent = f.getParentFile().getName();
                int label = -1;
                if (parent.startsWith("user_")) {
                    try { label = Integer.parseInt(parent.substring(5)); } catch (NumberFormatException ex) { label = -1; }
                }
                Mat img = imread(f.getAbsolutePath(), org.bytedeco.opencv.global.opencv_imgcodecs.CV_IMREAD_GRAYSCALE);
                Mat resized = new Mat();
                resize(img, resized, new Size(FACE_WIDTH, FACE_HEIGHT));
                images.put(i, resized);
                labelsArr[i] = label;
            }

            // labels Mat
            Mat labels = new Mat(faceFiles.size(), 1, opencv_core.CV_32SC1);
            IntBuffer ib = labels.createBuffer();
            for (int i = 0; i < labelsArr.length; i++) ib.put(i, labelsArr[i]);

            LBPHFaceRecognizer recognizer = LBPHFaceRecognizer.create();
            recognizer.train(images, labels);
            recognizer.save(MODEL_FILE);
            System.out.println("✓ Trained LBPH model saved to " + MODEL_FILE);
            return true;

        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    // --- Response types (kept for compatibility) ---
    public static class FaceResponse {
        public boolean success;
        public String message;

        public FaceResponse(boolean success, String message) {
            this.success = success;
            this.message = message;
        }

        @Override
        public String toString() {
            return "FaceResponse{" + "success=" + success + ", message='" + message + "'}";
        }
    }

    public static class RecognitionResult {
        public boolean success;
        public String message;
        public int userId;
        public double confidence;

        public RecognitionResult(boolean success, String message, int userId, double confidence) {
            this.success = success;
            this.message = message;
            this.userId = userId;
            this.confidence = confidence;
        }

        @Override
        public String toString() {
            return "RecognitionResult{" + "success=" + success + ", message='" + message + "', userId=" + userId + ", confidence=" + confidence + "}";
        }
    }
}
