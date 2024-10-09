export default function Indent({ children }: {children: React.ReactElement[] | React.ReactElement}) {
    return (
        <div className="ml-4">
            { children }
        </div>
    )
}