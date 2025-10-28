import fs from 'fs';
import pdfParse from 'pdf-parse';
import Papa from 'papaparse';

export class FileParser {
  static async parseFile(filePath: string, fileType: string): Promise<string> {
    switch (fileType.toLowerCase()) {
      case 'txt':
        return this.parseTxt(filePath);
      case 'pdf':
        return this.parsePdf(filePath);
      case 'csv':
        return this.parseCsv(filePath);
      case 'json':
        return this.parseJson(filePath);
      default:
        throw new Error(`Unsupported file type: ${fileType}`);
    }
  }

  private static parseTxt(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      fs.readFile(filePath, 'utf-8', (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
  }

  private static async parsePdf(filePath: string): Promise<string> {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  }

  private static parseCsv(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      fs.readFile(filePath, 'utf-8', (err, data) => {
        if (err) {
          reject(err);
          return;
        }

        const parsed = Papa.parse(data, { header: true });

        // Convert CSV to readable text format
        const text = parsed.data
          .map((row: any) => {
            return Object.entries(row)
              .map(([key, value]) => `${key}: ${value}`)
              .join(', ');
          })
          .join('\n');

        resolve(text);
      });
    });
  }

  private static parseJson(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      fs.readFile(filePath, 'utf-8', (err, data) => {
        if (err) {
          reject(err);
          return;
        }

        try {
          const jsonData = JSON.parse(data);
          // Convert JSON to readable text format
          resolve(JSON.stringify(jsonData, null, 2));
        } catch (error) {
          reject(new Error('Invalid JSON file'));
        }
      });
    });
  }
}
