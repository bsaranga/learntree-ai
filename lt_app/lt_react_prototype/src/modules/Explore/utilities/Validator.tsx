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

    if (output.field_classification === 'appropriate' && output.topic_classification === 'appropriate') {
        console.log('Good to graph!');
        await grapher();
    } else if (output.field_classification === "odd_match" || output.topic_classification === "odd_match") {
        showOddMatchToast(topic, field, output)
    } else if (output.field_classification === 'nonsensical' || output.topic_classification === 'nonsensical') {
        showUnintelligibleToast(topic, field, output)
    }
}

function showUnintelligibleToast(topic: string, field: string, output: ValidationModel) {
    toast.custom(t => {
        return <Toast visible={t.visible} 
                    onClose={() => toast.dismiss(t.id)} 
                    type="warning">
                        {
                            output.field_classification === 'nonsensical' && output.topic_classification === 'nonsensical'
                            && <p>We couldn't make sense of the <strong>{topic}</strong> and <strong>{field}</strong> you provided.</p>
                        }
                        {
                            output.topic_classification === 'nonsensical' && output.field_classification === 'appropriate'
                            && <p>We couldn't make sense of the <strong>{topic}</strong> you provided.</p>
                        }
                        {
                            output.field_classification === 'nonsensical' && output.topic_classification === 'appropriate'
                            && <p>We couldn't make sense of the <strong>{field}</strong> you provided.</p>
                        }
                        {
                            output.topic_classification === 'nonsensical' && output.field_classification === 'empty'
                            && <p>We couldn't make sense of the <strong>{topic}</strong> you provided, and the <strong>{field}</strong> was also empty.</p>
                        }
                        {
                            output.topic_classification === 'empty' && output.field_classification === 'nonsensical'
                            && <p>We couldn't make sense of the <strong>{field}</strong> you provided, and the <strong>{topic}</strong> was also empty.</p>
                        }
                </Toast>
    }, { duration: 4500 })
}

function showOddMatchToast(topic: string, field: string, output: ValidationModel) {
    toast.custom(t => {
        return <Toast visible={t.visible} 
                    onClose={() => toast.dismiss(t.id)} 
                    type="info">
                        <p>It looks like <strong>{topic}</strong> and <strong>{field}</strong> are an odd match.</p>
                        <p>How about <strong>{output.suggested_topic}</strong> in the context of <strong>{field},</strong></p>
                        <p>Or <strong>{topic}</strong> in the context of <strong>{output.suggested_field}</strong>?</p>
                </Toast>
    }, { duration: 4500 })
}

function showSafetyToast() {
    const to = setTimeout(() => {
        toast.custom(t => {
            return <Toast visible={t.visible} 
                        onClose={() => toast.dismiss(t.id)} 
                        type="info">
                            <p>We take intricate measures to keep this platform safe for everyone. Please hold.</p>
                    </Toast>
        }, { duration: 2500, position: "top-right" });
        clearTimeout(to);
    }, 1200);
}

export { showSafetyToast }