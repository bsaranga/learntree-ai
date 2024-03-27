import Spinner from "../../../components/UtilComponents/Spinner";

type DescriptionMessageProps = {
    message: string;
}

export default function DescriptionMessage({ message }: DescriptionMessageProps) {
    return <div className="self-center flex items-center gap-3">
        <Spinner size="small"/>
        <span className="font-semibold text-slate-800">{message}</span>
    </div>;
}