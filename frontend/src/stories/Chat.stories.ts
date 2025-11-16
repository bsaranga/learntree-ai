import { Chat } from '@/components/app/chat';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    component: Chat,
    title: 'App/Chat',
    tags: ['autodocs'],
} satisfies Meta<typeof Chat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {},
}