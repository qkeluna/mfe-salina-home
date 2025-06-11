import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { Transcoder } from '../viewmodel/ResumableUpload';
import { registerTranscoder, unregisterTranscoder } from './TranscoderRegistry';

export type TranscoderStatus = 'loaded' | 'terminated' | '';

class TranscoderVModel implements Transcoder {
  public isLoaded: boolean = false;
  private crossOriginIsolationCheckerWorker;
  private ffmpeg = new FFmpeg();
  private statusListeners: ((status: TranscoderStatus) => void)[] = [];

  private maxRetriesFfmpeg = 10;
  private retryDelayFfmpeg = 1000;

  private loadffmpeg = async ({
    retryCount = 0,
    onError,
  }: {
    retryCount?: number;
    onError?: () => void;
  } = {}) => {
    try {
      await this.ffmpeg.load({
        coreURL: await toBlobURL(`/home/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`/home/ffmpeg-core.wasm`, 'application/wasm'),
        workerURL: await toBlobURL(
          `/home/ffmpeg-core.worker.js`,
          'text/javascript',
        ),
      });
      this.isLoaded = true;
      this.notifyStatus('loaded');
      registerTranscoder(this);
    } catch (error) {
      const currentCount = retryCount + 1;
      console.log(`FFmpeg load error: retry count ${currentCount}`, error);

      if (retryCount < this.maxRetriesFfmpeg - 1) {
        setTimeout(
          () => this.loadffmpeg({ retryCount: currentCount, onError }),
          this.retryDelayFfmpeg,
        );
      } else {
        if (onError) {
          onError();
        }
        console.error('FFmpeg failed to load after multiple attempts.');
        this.notifyStatus('terminated'); // Optional: notify failure
      }
    }
  };

  private notifyStatus(status: TranscoderStatus) {
    this.statusListeners.forEach((listener) => listener(status));

    // Optionally clear listeners if you only want one-time use:
    if (status === 'terminated') {
      this.statusListeners = [];
    }
  }

  constructor({ onError }: { onError?: () => void } = {}) {
    // super();
    this.crossOriginIsolationCheckerWorker = new Worker(
      '/ffmpeg/app.worker.js',
    );
    this.crossOriginIsolationCheckerWorker.onmessage = (event) => {
      console.log({ crossOriginIsolated: event.data });
    };

    this.loadffmpeg({ onError });
  }

  public checkLogs = (
    progress_callback: (count: number) => void,
    message_callback: (text: string) => void,
    error_callback: (error_message: string) => void,
  ) => {
    this.ffmpeg.on('log', ({ message }) => {
      console.log(message);
      const errorParameters = ['Please consider specifying a lower framerate'];

      message_callback(message);

      if (errorParameters.includes(message)) {
        console.log('Error Transcoding');
        error_callback(message);
      }
    });

    this.ffmpeg.on('progress', ({ progress }) => {
      if (progress <= 1) {
        progress_callback(progress);
        console.log('Transcoding progress: ', progress);
      }
    });
  };

  public onStatusChange(callback: (status: TranscoderStatus) => void) {
    // If already loaded, notify immediately
    if (this.isLoaded) {
      callback('loaded');
    }

    this.statusListeners.push(callback);
  }

  public processMedia = async (file: File) => {
    try {
      const slicedfile = file;
      const blob = new Blob([slicedfile], { type: slicedfile.type });
      const url = URL.createObjectURL(blob);
      await this.ffmpeg.writeFile('input.mp4', await fetchFile(url));
      await this.ffmpeg.exec([
        '-i',
        'input.mp4',
        // explicitly select the first audio stream from the first input file
        '-map',
        '0:a:0',
        '-af',
        'highpass=f=200, lowpass=f=3000, afftdn=nf=-80:rf=-80',
        '-b:a',
        '64k',
        // handle high frame rate videos
        '-vsync',
        'vfr',
        '-fps_mode',
        'vfr',
        // output only audio (no video)
        '-vn',
        'output.mp3',
      ]);
      const fileData = await this.ffmpeg.readFile('output.mp3');
      const data = new Uint8Array(fileData as ArrayBuffer);

      return data;
    } catch (err) {
      console.log(err);
      throw new Error('Error transcoding');
    }
  };

  public reload = async () => {
    // this.ffmpeg = new FFmpeg(); // 🔁 Create new instance
    await this.loadffmpeg(); // Reload FFmpeg core
  };

  public terminate = (deleteInstance = true) => {
    this.ffmpeg.terminate();
    this.isLoaded = false;

    if (deleteInstance) {
      this.notifyStatus('terminated');
      unregisterTranscoder(this); // Clean up
    }
  };
}

export default TranscoderVModel;
