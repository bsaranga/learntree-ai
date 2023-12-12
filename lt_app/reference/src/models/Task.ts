export default interface Task {
    taskId: number,
    taskName: string,
    addedDate: string
    status: 'pending' | 'completed'
    completedDate?: string
}