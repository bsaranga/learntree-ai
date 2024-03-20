import { IChunkType, ITransformedChunk } from "./transformers";

export const stateContainer = {
    buffer: "" as string,
    outputBuffer: [] as ITransformedChunk[],
    referenceChars: ['\n', '$', '%'],
    jsonMode: false,
    characters: {
        '$': {
            count: 0,
            limit: 2,
            decrement: false,
            update: function (char: string) {
                if (this.count === this.limit) {
                    this.decrement = true;
                }

                // Not a double dollar scenario
                if (this.count === 1 && char != '$') {
                    this.limit = 1;
                }

                if (!this.decrement && char === '$' && this.count < this.limit) {
                    this.count += 1;
                } else if (this.decrement && char === '$' && this.count > 0) {
                    this.count -= 1;
                    if (this.count === 0) {
                        this.limit = 2;
                        this.decrement = false;
                    }
                }
            }
        },
        '%': {
            count: 0,
            mode: '',
            limit: 3,
            outerRef: null,
            decrement: false,
            update: function (char: string) {
                if (this.count === this.limit) {
                    this.decrement = true;
                }

                // Not a triple percentage scenario
                if (this.count === 2 && char != '%') {
                    this.limit = 2;
                }

                if (!this.decrement && char === '%' && this.count < this.limit) {
                    this.count += 1;

                    // set the mode based on the count
                    switch (this.count) {
                        case 2:
                            this.outerRef.jsonMode = true;
                            this.mode = 'citation_mode';
                            break;
                        case 3:
                            this.outerRef.jsonMode = true;
                            this.mode = 'reference_mode'
                            break;
                    }
                } else if (this.decrement && char === '%' && this.count > 0) {
                    this.count -= 1;
                    // reset state
                    if (this.count === 0) {
                        this.limit = 3;
                        this.decrement = false;
                        this.outerRef.jsonMode = false;
                    }
                }
            }
        }
    },
    initializeOuterRef: function () {
        this.characters['%'].outerRef = this;
    },
    updateState: function (char: string) {
        this.characters['$'].update(char)
        this.characters['%'].update(char)
    },
    getChunkType(): IChunkType {
        if (this.characters['$'].count > 0) return 'math'
        else return 'plaintext'
    },
    nextIter: function () {
        this.buffer = ''
        this.outputBuffer = []
    }
}