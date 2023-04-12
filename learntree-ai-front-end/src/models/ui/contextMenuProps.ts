interface ContextMenuProps {
    visibility: boolean,
    x: number,
    y: number,
    eli5?: () => void,
    standard?: () => void,
    expert?: () => void
}

export default ContextMenuProps;