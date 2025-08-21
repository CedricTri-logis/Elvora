import { chromium, Browser, Page } from 'playwright';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

interface RegistreFoncierOptions {
  username?: string;
  password?: string;
  downloadDir?: string;
}

class RegistreFoncierScraper {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private username: string;
  private password: string;
  private downloadDir: string;

  constructor(options: RegistreFoncierOptions = {}) {
    this.username = options.username || process.env.REGISTRE_USERNAME || '';
    this.password = options.password || process.env.REGISTRE_PASSWORD || '';
    this.downloadDir = options.downloadDir || path.join(__dirname, '..', 'downloads');
    
    if (!this.username || !this.password) {
      throw new Error('Username and password are required');
    }

    if (!fs.existsSync(this.downloadDir)) {
      fs.mkdirSync(this.downloadDir, { recursive: true });
    }
  }

  async init(): Promise<void> {
    this.browser = await chromium.launch({
      headless: false,
      slowMo: 100
    });

    const context = await this.browser.newContext({
      acceptDownloads: true
    });

    this.page = await context.newPage();
  }

  async login(): Promise<void> {
    if (!this.page) throw new Error('Browser not initialized');

    console.log('Navigating to login page...');
    await this.page.goto('https://www.registrefoncier.gouv.qc.ca/Sirf/', {
      waitUntil: 'networkidle'
    });

    console.log('Waiting for login form...');
    await this.page.waitForSelector('#username', { timeout: 30000 });
    
    console.log('Entering credentials...');
    await this.page.fill('#username', this.username);
    await this.page.fill('#password', this.password);
    
    console.log('Submitting login form...');
    await this.page.click('button[type="submit"], input[type="submit"]');
    
    await this.page.waitForLoadState('networkidle');
    console.log('Login successful!');
  }

  async searchProperty(cadastre: string): Promise<void> {
    if (!this.page) throw new Error('Browser not initialized');

    console.log(`Searching for cadastre: ${cadastre}`);
    
    await this.page.waitForSelector('input[name="cadastre"], #cadastre', { timeout: 30000 });
    await this.page.fill('input[name="cadastre"], #cadastre', cadastre);
    
    await this.page.click('button[type="submit"], input[value="Rechercher"]');
    await this.page.waitForLoadState('networkidle');
  }

  async downloadActeVente(): Promise<string> {
    if (!this.page) throw new Error('Browser not initialized');

    console.log('Looking for acte de vente...');
    
    const acteLink = await this.page.locator('a:has-text("Acte de vente"), a:has-text("Vente")').first();
    
    if (!await acteLink.isVisible()) {
      throw new Error('Acte de vente not found');
    }

    const downloadPromise = this.page.waitForEvent('download');
    await acteLink.click();
    
    const download = await downloadPromise;
    const fileName = download.suggestedFilename();
    const filePath = path.join(this.downloadDir, fileName);
    
    await download.saveAs(filePath);
    console.log(`Document saved to: ${filePath}`);
    
    return filePath;
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async scrapeActeVente(cadastre: string): Promise<string> {
    try {
      await this.init();
      await this.login();
      await this.searchProperty(cadastre);
      const filePath = await this.downloadActeVente();
      return filePath;
    } catch (error) {
      console.error('Error during scraping:', error);
      throw error;
    } finally {
      await this.close();
    }
  }
}

async function main() {
  const cadastre = process.argv[2];
  
  if (!cadastre) {
    console.error('Usage: npm run scrape <cadastre_number>');
    process.exit(1);
  }

  const scraper = new RegistreFoncierScraper();
  
  try {
    const filePath = await scraper.scrapeActeVente(cadastre);
    console.log(`Successfully downloaded acte de vente to: ${filePath}`);
  } catch (error) {
    console.error('Failed to download acte de vente:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { RegistreFoncierScraper };