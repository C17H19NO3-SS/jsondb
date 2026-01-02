import fs from "node:fs";
import path from "node:path";
import _ from "lodash";

export class JsonDB {
  private filePath: string;
  private data: Record<string, any>;

  /**
   * Initializes the JsonDB database class.
   * @param filePath - The path where the JSON file will be saved.
   */
  constructor(filePath: string) {
    this.filePath = filePath;
    this.data = {};
    this.load();
  }

  /**
   * Loads the database from disk.
   * Creates the file if it doesn't exist.
   */
  private load(): void {
    if (!fs.existsSync(this.filePath)) {
      this.save();
      return;
    }

    try {
      const fileContent = fs.readFileSync(this.filePath, "utf-8");
      this.data = JSON.parse(fileContent);
    } catch (error) {
      console.error("Error loading database:", error);
      this.data = {};
    }
  }

  /**
   * Saves the current data to disk.
   */
  private save(): void {
    try {
      // Create directory if it doesn't exist
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(
        this.filePath,
        JSON.stringify(this.data, null, 2),
        "utf-8"
      );
    } catch (error) {
      console.error("Error saving database:", error);
    }
  }

  /**
   * Adds or updates a key-value pair.
   * Supports full depth nested object access via dot notation (.).
   * @param key - Key (e.g. "user.address.city")
   * @param value - Value
   */
  public set(key: string, value: any): void {
    _.set(this.data, key, value);
    this.save();
  }

  /**
   * Retrieves the value corresponding to the given key.
   * Supports dot notation.
   * @param key - Key
   * @returns Value or undefined
   */
  public get<T = any>(key: string): T | any {
    return _.get(this.data, key);
  }

  /**
   * Deletes the given key and its value.
   * Supports dot notation.
   * @param key - Key
   */
  public delete(key: string): void {
    _.unset(this.data, key);
    this.save();
  }

  /**
   * Checks if a key exists.
   * Supports dot notation.
   * @param key - Key
   * @returns true if exists, false otherwise
   */
  public has(key: string): boolean {
    return _.has(this.data, key);
  }

  /**
   * Retrieves all data.
   */
  public getAll(): Record<string, any> {
    return this.data;
  }

  /**
   * Clears the database completely.
   */
  public clear(): void {
    this.data = {};
    this.save();
  }
}
