import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Task {
    id: bigint;
    text: string;
    isDone: boolean;
}
export interface backendInterface {
    addNote(note: string): Promise<void>;
    addTask(taskText: string): Promise<void>;
    clearNotes(): Promise<void>;
    clearTasks(): Promise<void>;
    completeTask(taskId: bigint): Promise<void>;
    getNotes(): Promise<Array<string>>;
    getTasks(): Promise<Array<Task>>;
}
