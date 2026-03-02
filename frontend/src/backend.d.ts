import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface PlayerRegistration {
    status: string;
    paymentScreenshot?: ExternalBlob;
    playerEmail: string;
    playerName: string;
    phone: string;
    tournamentId: string;
}
export interface Tournament {
    id: string;
    status: string;
    date: string;
    game: string;
    name: string;
    registeredSlots: bigint;
    description: string;
    totalSlots: bigint;
    entryFee: bigint;
    prizePool: bigint;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createTournament(name: string, game: string, date: string, prizePool: bigint, entryFee: bigint, totalSlots: bigint, description: string): Promise<string>;
    deleteTournament(id: string): Promise<void>;
    getAllTournaments(): Promise<Array<Tournament>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getRegistrationsByTournament(tournamentId: string): Promise<Array<PlayerRegistration>>;
    getTournament(id: string): Promise<Tournament>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerPlayer(tournamentId: string, playerName: string, playerEmail: string, phone: string, paymentScreenshot: ExternalBlob | null): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateRegistrationStatus(tournamentId: string, playerEmail: string, status: string): Promise<void>;
    updateTournament(id: string, name: string, game: string, date: string, prizePool: bigint, entryFee: bigint, totalSlots: bigint, registeredSlots: bigint, description: string, status: string): Promise<void>;
}
