import toast from "react-hot-toast";
import ValidationModel from "../../../types/ValidationModel";
import Toast from "../../../components/UtilComponents/Toast";

export default async function validateInput(topic: string, field: string, grapher: () => Promise<void>) {
    const path: string = "/gpt/validation/invoke";

    const bodyStr: string = JSON.stringify({
        input: {
            topic: topic,
            field: field,
        },
    });

    const { output }: {output: ValidationModel} = await (await fetch(path, {
        method: "POST",
        body: bodyStr,
    })).json();

    console.log(output);

    /* fetch(path, {
        method: "POST",
        body: bodyStr,
    }).then(res => res.json()
        .then(({ output }: { output: ValidationModel }) => {
            console.log(output)
            if (output.field_classification === 'appropriate' && output.topic_classification === 'appropriate') {
                console.log('Good to graph!');
                grapher();
            } else {
                if (output.field_classification === "odd_match" || output.topic_classification === "odd_match") {
                    toast.custom(t => {
                        return <Toast visible={t.visible} 
                                    onClose={() => toast.dismiss(t.id)} 
                                    type="info">
                                        <p>It looks like <strong>{topic}</strong> and <strong>{field}</strong> are an odd match.</p>
                                        <p>How about <strong>{output.suggested_topic}</strong> in the context of <strong>{field},</strong></p>
                                        <p>Or <strong>{topic}</strong> in the context of <strong>{output.suggested_field}</strong>?</p>
                                </Toast>
                    }, { duration: 10000 })
                }
            }
        })); */
}