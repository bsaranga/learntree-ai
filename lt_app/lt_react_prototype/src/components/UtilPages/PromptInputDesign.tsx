import ConceptMapLink from "../UtilComponents/ConceptMapLink";
import Prompter from "../UtilComponents/Prompter";
import ResponseCard from "../UtilComponents/ResponseCard";

export default function PromptInputDesign() {

    const defaultResponse = <>
    LearnTree is all about exploring knowledge with the use of <strong>concept maps</strong>. 
    Concept maps are quite similar to mind maps but they are laid out differently.
    Concepts are represented as nodes on an interactive graph.
    Links are made between related nodes with descriptions about their relationship.
    </>

    return (
    <>
        <div className="h-screen flex flex-col justify-end items-center">
            <div className="flex flex-col justify-end overflow-y-scroll rounded-md h-[85%] w-[750px] px-6 pb-4">
                <ResponseCard response={defaultResponse} />
                <ResponseCard response="Here are some concept maps that you can explore...">
                    <ConceptMapLink topic="The Big Bang" field="Cosmology"/>
                    <ConceptMapLink topic="Extinction of dinosaurs" field="Paleontology"/>
                </ResponseCard>
            </div>
            <div className="mb-10">
                <Prompter/>
            </div>  
        </div>
    </>)
}