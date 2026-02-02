// A simple, pure TypeScript implementation of a Neural Network (Feed Forward)
// Capable of learning patterns from text (Bag of Words approach)

interface NeuralConfig {
  inputSize: number;
  hiddenSize: number;
  outputSize: number;
  learningRate: number;
}

export class SimpleNeuralNet {
  inputSize: number;
  hiddenSize: number;
  outputSize: number;
  learningRate: number;

  weightsInputHidden: number[][];
  weightsHiddenOutput: number[][];
  biasHidden: number[];
  biasOutput: number[];

  // Vocabulary for text processing
  vocab: Map<string, number> = new Map();
  labels: Map<string, number> = new Map();
  reverseLabels: Map<number, string> = new Map();

  constructor(config: NeuralConfig = { inputSize: 10, hiddenSize: 10, outputSize: 2, learningRate: 0.1 }) {
    this.inputSize = config.inputSize;
    this.hiddenSize = config.hiddenSize;
    this.outputSize = config.outputSize;
    this.learningRate = config.learningRate;

    // Initialize weights and biases with random values
    this.weightsInputHidden = this.randomMatrix(this.inputSize, this.hiddenSize);
    this.weightsHiddenOutput = this.randomMatrix(this.hiddenSize, this.outputSize);
    this.biasHidden = this.randomVector(this.hiddenSize);
    this.biasOutput = this.randomVector(this.outputSize);
  }

  // --- Helpers ---

  private randomMatrix(rows: number, cols: number): number[][] {
    return Array.from({ length: rows }, () => Array.from({ length: cols }, () => Math.random() * 2 - 1));
  }

  private randomVector(size: number): number[] {
    return Array.from({ length: size }, () => Math.random() * 2 - 1);
  }

  private sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-x));
  }

  private sigmoidDerivative(x: number): number {
    return x * (1 - x);
  }

  // --- Text Processing ---

  private buildVocab(data: { input: string; output: string }[]) {
    const words = new Set<string>();
    const labels = new Set<string>();

    data.forEach(item => {
      this.tokenize(item.input).forEach(w => words.add(w));
      labels.add(item.output);
    });

    this.vocab.clear();
    let i = 0;
    words.forEach(w => this.vocab.set(w, i++));
    this.inputSize = Math.max(1, i); // Resize input to vocab size

    this.labels.clear();
    this.reverseLabels.clear();
    let j = 0;
    labels.forEach(l => {
      this.labels.set(l, j);
      this.reverseLabels.set(j, l);
      j++;
    });
    this.outputSize = Math.max(1, j); // Resize output to label count

    // Re-initialize weights with new sizes
    this.weightsInputHidden = this.randomMatrix(this.inputSize, this.hiddenSize);
    this.weightsHiddenOutput = this.randomMatrix(this.hiddenSize, this.outputSize);
    this.biasHidden = this.randomVector(this.hiddenSize);
    this.biasOutput = this.randomVector(this.outputSize);
  }

  private tokenize(text: string): string[] {
    return text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 0);
  }

  private textToVector(text: string): number[] {
    const vector = new Array(this.inputSize).fill(0);
    const tokens = this.tokenize(text);
    tokens.forEach(token => {
      if (this.vocab.has(token)) {
        vector[this.vocab.get(token)!] = 1;
      }
    });
    return vector;
  }

  // --- Core Logic ---

  public train(data: { input: string; output: string }[], iterations: number = 100) {
    if (data.length === 0) return { error: 0, iterations: 0 };

    this.buildVocab(data);

    let totalError = 0;

    for (let iter = 0; iter < iterations; iter++) {
      totalError = 0;
      
      data.forEach(item => {
        // Prepare input/output
        const inputs = this.textToVector(item.input);
        const targetOutput = new Array(this.outputSize).fill(0);
        targetOutput[this.labels.get(item.output)!] = 1;

        // Forward pass
        const hiddenRaw = inputs.map((_, i) => 
          this.weightsInputHidden[i].reduce((sum, w, j) => sum + w * inputs[i], 0)
        ); // Simplified dot product logic (actually need matrix mult)
        
        // Correct Matrix Multiplication: Hidden = Sigmoid(Input * Weights + Bias)
        const hiddenInputs = new Array(this.hiddenSize).fill(0).map((_, h) => {
            let sum = 0;
            for(let i=0; i<this.inputSize; i++) {
                sum += inputs[i] * this.weightsInputHidden[i][h];
            }
            return sum + this.biasHidden[h];
        });
        const hiddenOutputs = hiddenInputs.map(this.sigmoid);

        const finalInputs = new Array(this.outputSize).fill(0).map((_, o) => {
            let sum = 0;
            for(let h=0; h<this.hiddenSize; h++) {
                sum += hiddenOutputs[h] * this.weightsHiddenOutput[h][o];
            }
            return sum + this.biasOutput[o];
        });
        const finalOutputs = finalInputs.map(this.sigmoid);


        // Calculate Error
        const outputErrors = targetOutput.map((t, i) => t - finalOutputs[i]);
        totalError += outputErrors.reduce((sum, e) => sum + Math.abs(e), 0);

        // Backward pass
        const outputGradients = finalOutputs.map((o, i) => outputErrors[i] * this.sigmoidDerivative(o));
        
        // Calculate Hidden Errors
        const hiddenErrors = new Array(this.hiddenSize).fill(0).map((_, h) => {
            let sum = 0;
            for(let o=0; o<this.outputSize; o++) {
                sum += outputErrors[o] * this.weightsHiddenOutput[h][o];
            }
            return sum;
        });
        
        const hiddenGradients = hiddenOutputs.map((h, i) => hiddenErrors[i] * this.sigmoidDerivative(h));

        // Update Weights (Hidden -> Output)
        for(let h=0; h<this.hiddenSize; h++) {
            for(let o=0; o<this.outputSize; o++) {
                this.weightsHiddenOutput[h][o] += this.learningRate * outputGradients[o] * hiddenOutputs[h];
            }
        }
        
        // Update Biases (Output)
        for(let o=0; o<this.outputSize; o++) {
            this.biasOutput[o] += this.learningRate * outputGradients[o];
        }

        // Update Weights (Input -> Hidden)
        for(let i=0; i<this.inputSize; i++) {
            for(let h=0; h<this.hiddenSize; h++) {
                this.weightsInputHidden[i][h] += this.learningRate * hiddenGradients[h] * inputs[i];
            }
        }
        
        // Update Biases (Hidden)
        for(let h=0; h<this.hiddenSize; h++) {
            this.biasHidden[h] += this.learningRate * hiddenGradients[h];
        }
      });
    }

    return { error: totalError / data.length, iterations };
  }

  public run(text: string): any {
    if (this.vocab.size === 0) return "Not trained";

    const inputs = this.textToVector(text);

    // Forward pass
    const hiddenInputs = new Array(this.hiddenSize).fill(0).map((_, h) => {
        let sum = 0;
        for(let i=0; i<this.inputSize; i++) {
            sum += inputs[i] * this.weightsInputHidden[i][h];
        }
        return sum + this.biasHidden[h];
    });
    const hiddenOutputs = hiddenInputs.map(this.sigmoid);

    const finalInputs = new Array(this.outputSize).fill(0).map((_, o) => {
        let sum = 0;
        for(let h=0; h<this.hiddenSize; h++) {
            sum += hiddenOutputs[h] * this.weightsHiddenOutput[h][o];
        }
        return sum + this.biasOutput[o];
    });
    const finalOutputs = finalInputs.map(this.sigmoid);

    // Find best output
    let maxIndex = 0;
    let maxVal = finalOutputs[0];
    for(let i=1; i<this.outputSize; i++) {
        if(finalOutputs[i] > maxVal) {
            maxVal = finalOutputs[i];
            maxIndex = i;
        }
    }

    return this.reverseLabels.get(maxIndex) || "Unknown";
  }

  // Serialization
  public toJSON() {
    return {
      weightsInputHidden: this.weightsInputHidden,
      weightsHiddenOutput: this.weightsHiddenOutput,
      biasHidden: this.biasHidden,
      biasOutput: this.biasOutput,
      vocab: Array.from(this.vocab.entries()),
      labels: Array.from(this.labels.entries()),
      config: {
          inputSize: this.inputSize,
          hiddenSize: this.hiddenSize,
          outputSize: this.outputSize,
          learningRate: this.learningRate
      }
    };
  }

  public fromJSON(json: any) {
    this.weightsInputHidden = json.weightsInputHidden;
    this.weightsHiddenOutput = json.weightsHiddenOutput;
    this.biasHidden = json.biasHidden;
    this.biasOutput = json.biasOutput;
    this.vocab = new Map(json.vocab);
    this.labels = new Map(json.labels);
    this.reverseLabels = new Map();
    this.labels.forEach((v, k) => this.reverseLabels.set(v, k));
    
    this.inputSize = json.config.inputSize;
    this.hiddenSize = json.config.hiddenSize;
    this.outputSize = json.config.outputSize;
    this.learningRate = json.config.learningRate;
  }
}
