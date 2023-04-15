interface IChatRequestModel {
    ConnectionId: string,
    Concepts: string[],
    Domain: string,
    IncludeEquations: boolean
}

export default IChatRequestModel;