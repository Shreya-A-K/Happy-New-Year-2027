import {
  FilesetResolver,
  ImageSegmenter,
} from "@mediapipe/tasks-vision";

let segmenter = null;

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite";

export async function initializePersonSegmenter() {
  if (segmenter) return segmenter;

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
  );

  segmenter = await ImageSegmenter.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: MODEL_URL,
      delegate: "CPU",
    },
    runningMode: "IMAGE",
    outputCategoryMask: false,
    outputConfidenceMasks: true,
  });

  return segmenter;
}

export async function segmentPerson(imageElement) {
  const activeSegmenter = await initializePersonSegmenter();

  const result = activeSegmenter.segment(imageElement);

  try {
    const mask = result.confidenceMasks?.[0];

    if (!mask) {
      throw new Error("Person confidence mask unavailable.");
    }

    return {
      width: mask.width,
      height: mask.height,
      data: new Float32Array(mask.getAsFloat32Array()),
    };
  } finally {
    result.confidenceMasks?.forEach((mask) => mask.close());
  }
}