import { encoding_for_model } from 'tiktoken';

export class Chunker {
  private static encoder = encoding_for_model('gpt-3.5-turbo');
  private static MAX_TOKENS = 1000;

  static chunkText(text: string): string[] {
    const chunks: string[] = [];
    const tokens = this.encoder.encode(text);

    for (let i = 0; i < tokens.length; i += this.MAX_TOKENS) {
      const chunkTokens = tokens.slice(i, i + this.MAX_TOKENS);
      const chunkText = this.encoder.decode(chunkTokens);
      chunks.push(chunkText);
    }

    return chunks;
  }

  static countTokens(text: string): number {
    return this.encoder.encode(text).length;
  }

  static free() {
    this.encoder.free();
  }
}
