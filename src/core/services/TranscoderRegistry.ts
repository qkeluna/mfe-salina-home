// TranscoderRegistry.ts
import TranscoderVModel from './Transcoder';

const transcoderInstances = new Set<TranscoderVModel>();

export const registerTranscoder = (instance: TranscoderVModel) => {
  transcoderInstances.add(instance);
};

export const unregisterTranscoder = (instance: TranscoderVModel) => {
  transcoderInstances.delete(instance);
};

export const terminateAllActiveTranscoder = () => {
  if (transcoderInstances.size === 0) return;
  transcoderInstances.forEach((instance) => instance.terminate());
  transcoderInstances.clear();
};
