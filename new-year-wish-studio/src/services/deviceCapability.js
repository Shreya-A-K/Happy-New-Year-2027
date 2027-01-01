
export async function checkDeviceCapability() {
  // WebGPU requires a secure context.
  if (!window.isSecureContext) {
    return {
      supported: false,
      reason: "A secure HTTPS connection is required.",
    };
  }

  // Check whether WebGPU exists.
  if (!navigator.gpu) {
    return {
      supported: false,
      reason: "WebGPU is not supported by this browser.",
    };
  }

  try {
    const adapter = await navigator.gpu.requestAdapter();

    if (!adapter) {
      return {
        supported: false,
        reason: "No compatible GPU adapter was found.",
      };
    }

    const device = await adapter.requestDevice();

    device.destroy();

    return {
      supported: true,
      reason: "WebGPU is available.",
    };
  } catch (error) {
    console.error("GPU capability check failed:", error);

    return {
      supported: false,
      reason: "Unable to initialise the GPU.",
    };
  }
}
