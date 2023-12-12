import type Task from "@/models/Task";

export default function fetchTodoItems(): Promise<Task[]> {
    const delay = Math.round(Math.random() * 2000);
    console.log(`Data loading delay: ${delay} ms`)
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve([
                {
                    taskId: 1,
                    taskName: 'Take out the trash',
                    addedDate: 'Today',
                    status: 'pending'
                },
                {
                    taskId: 2,
                    taskName: 'Water the plants',
                    addedDate: 'Today',
                    status: 'pending'
                },
                {
                    taskId: 3,
                    taskName: 'Feed the pets',
                    addedDate: 'Today',
                    status: 'pending'
                }
            ])
        }, delay);
    })
}