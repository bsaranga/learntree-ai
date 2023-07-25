import { KatexData } from "react-latex-next/dist/types";

interface IDescription {
    description: string,
    katex: KatexData[],
    descriptionType: "ELI5" | "Standard" | "Expert" | null;
}

export default IDescription;