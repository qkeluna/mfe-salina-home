import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { Transcoder } from "../viewmodel/ResumableUpload";

class TranscoderVModel implements Transcoder {

    private crossOriginIsolationCheckerWorker;
    private ffmpeg = new FFmpeg();
    private loadffmpeg = async () => {
        try {
            await this.ffmpeg.load({
                coreURL: await toBlobURL(`/home/ffmpeg-core.js`, 'text/javascript'),
                wasmURL: await toBlobURL(`/home/ffmpeg-core.wasm`, 'application/wasm'),
                workerURL: await toBlobURL(
                `/home/ffmpeg-core.worker.js`,
                'text/javascript',
                ),
            });
        } catch (error) {
            console.log('FFmpeg load error:', error);
        }
    };

    constructor(){
        // super();
        this.crossOriginIsolationCheckerWorker = new Worker('/ffmpeg/app.worker.js');
        this.crossOriginIsolationCheckerWorker.onmessage = (event) => {
            console.log({ crossOriginIsolated: event.data });
        };

        this.loadffmpeg();
    }

    public checkLogs = (progress_callback: (count: number) => void, message_callback: (text: string) => void, error_callback: (error_message: string) => void) => {
        this.ffmpeg.on('log', ({ message }) => {
            console.log(message);
            const errorParameters = ['Please consider specifying a lower framerate'];

            message_callback(message);

            if (errorParameters.includes(message)) {
                console.log("Error Transcoding");
                error_callback(message);
            }
        })

        this.ffmpeg.on('progress', ({ progress }) => {
            if (progress <= 1) {
                progress_callback(progress);
                console.log("Transcoding progress: ", progress)
            }
        });
    }

    public processMedia = async (file: File) => {
        try{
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
            // const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
            // const finalBlobUrl = URL.createObjectURL(audioBlob);

            // const a = document.createElement("a")

            // const newFilename = file.name.split(".")
            // newFilename.pop();

            // a.download = `${newFilename}.mp3`
            // a.href = finalBlobUrl
            // a.click()
            // setTimeout(() => {
            //     URL.revokeObjectURL(a.href)
            //     a.remove()
            // }, 200)

            return data;
        } catch(err) {
            console.log(err);
            throw new Error('Error transcoding');
        }
    }

    public terminate = () => {
      this.ffmpeg.terminate();  
    };
}

export default TranscoderVModel;