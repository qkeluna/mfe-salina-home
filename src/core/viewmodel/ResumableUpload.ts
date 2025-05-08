export interface Transcoder {
    checkLogs: (progress_callback: (count: number) => void, message_callback: (text: string) => void, error_callback: (text: string) => void) => void;
    processMedia: (file: File) => Promise<Uint8Array<ArrayBuffer>>;
    terminate: () => void;
}