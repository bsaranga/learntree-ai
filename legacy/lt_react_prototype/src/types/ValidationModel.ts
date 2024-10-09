type classification = 'empty' | 'appropriate' | 'nonsensical' | 'vulgar_sexual' | 'instructional' | 'too_long' | 'code' | 'combination' | 'odd_match' | 'bad_spelling';

export default interface ValidationModel {
    topic_classification: classification
    field_classification: classification,
    suggested_field?: string,
    suggested_topic?: string,
    suggested_spelling?: string,
    suggested_fields?: string[]
}