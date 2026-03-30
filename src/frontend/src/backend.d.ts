import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface MangaCreation {
    panelCount: bigint;
    promptText: string;
    timestamp: bigint;
}
export interface backendInterface {
    deleteMangaCreation(id: string): Promise<void>;
    getRecentMangaCreations(): Promise<Array<MangaCreation>>;
    saveMangaCreation(id: string, promptText: string, panelCount: bigint): Promise<void>;
}
