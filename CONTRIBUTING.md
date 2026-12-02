# Contributing to AI Atlas

Thank you for your interest in contributing to AI Atlas! This document provides guidelines and instructions for contributing to this project.

## Ways to Contribute

There are several ways you can contribute to AI Atlas:

1. **Add new European AI services**: Help us expand our directory by adding new services.
2. **Update existing services**: Keep information accurate and up-to-date.
3. **Improve the UI/UX**: Enhance the user interface and experience.
4. **Fix bugs**: Help us identify and fix issues.
5. **Add new features**: Suggest and implement new features.
6. **Improve documentation**: Help us make our documentation more comprehensive and clear.

## Adding a New AI Service

The most common contribution is adding a new European AI service to our directory. Here's how to do it:

### Step 1: Fork the Repository

1. Click the "Fork" button at the top right of the [repository page](https://github.com/northwindlabs/ai-atlas).
2. Clone your forked repository to your local machine:
   ```bash
   git clone https://github.com/<your-username>/ai-atlas.git
   cd ai-atlas
   ```

Not comfortable editing JSON? [Suggest the service in an issue](https://github.com/northwindlabs/ai-atlas/issues/new/choose) instead and we'll add it.

### Step 2: Add the Service

1. Open `src/data/atlas.json`.
2. Add an entry to `items`. Use the category keys in `categories` for `cats` (a service can be in several).
3. Follow this format:

   ```json
   {
     "name": "Service Name",
     "desc": "Brief description of the service (max 150 characters)",
     "country": "🇸🇪",
     "hq": "🇸🇪",
     "legal": null,
     "link": "https://example.com/",
     "cats": ["chat"],
     "provider": null,
     "providerCountry": null,
     "location": null,
     "selfHost": null,
     "sov": 0,
     "ai": { "c": "unk", "t": "Not named" },
     "evidence": "none",
     "sources": ["https://example.com/privacy"],
     "labels": [],
     "parent": null,
     "status": "proposed"
   }
   ```

   Leave hosting, legal entity and AI fields as `null` / `"unk"` if you haven't checked them. The card then says "Not found yet". Only fill them in from the company's own documents (privacy policy, DPA, subprocessor list, terms, imprint, trust centre), and add those pages to `sources`.

   Keep `status` as `"proposed"`. Proposed services don't show on the site; a maintainer reviews the entry and sets it to `"listed"`.

4. Run the data check:
   ```bash
   npm run check:data
   ```
   It validates `atlas.json`: required fields, allowed values, real URLs, known categories and no duplicate names. `npm run build` runs it too, so a pull request that fails it can't be deployed.

### Field reference

| Field                          | What to put                                                                                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                         | Product name, unique in the file                                                                                                                         |
| `desc`                         | What it does, mentioning at least one AI feature (max 150 characters)                                                                                    |
| `country`                      | Flag of the country the company is mainly based in                                                                                                       |
| `hq`                           | Flag of the headquarters, usually the same as `country`                                                                                                  |
| `legal`                        | Flag of the country the company is legally registered in, if different (often in the terms of service). `null` if not checked                            |
| `parent`                       | Owning company, if any, e.g. `"Example Group AB, Sweden"`. Otherwise `null`                                                                              |
| `link`                         | Official website                                                                                                                                         |
| `cats`                         | One or more category keys from `categories` at the top of the file                                                                                       |
| `provider` / `providerCountry` | Hosting provider and its country flag, e.g. `"Scaleway"` / `"🇫🇷"`. `null` if not found                                                                   |
| `location`                     | Where data is stored, as lowercase codes, e.g. `"eu"`, `"eea"`, `"de"`, `"ch (storage), eu (AI)"`. `null` if not found                                   |
| `selfHost`                     | Whether it can run on your own servers: `"no"`, `"yes"` or e.g. `"yes (on-prem)"`. `null` if not checked                                                 |
| `sov`                          | Hosting level: `3` European-owned servers (or self-hosted), `2` data in the EU but a US-owned provider is involved, `1` US by default, `0` not found yet |
| `ai.c`                         | AI models used: `eu`, `us`, `mixed` (European + US), `choice` (you pick), `unk` (not found yet)                                                          |
| `ai.t`                         | The models or provider in words, e.g. `"Mistral"`                                                                                                        |
| `evidence`                     | Best source you found: `policy` (privacy policy, DPA, subprocessor list), `website`, or `none`                                                           |
| `sources`                      | URLs of the company documents you used                                                                                                                   |
| `labels`                       | Leave as `[]` (maintainers set these)                                                                                                                    |
| `status`                       | `"proposed"`                                                                                                                                             |

Fields not in the example (`fullyEuropean`, `europeanOption`, `hostOptions` and others) are set by maintainers after review.

### Step 3: Test Your Changes

1. Install dependencies if you haven't already:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.
4. To preview your card, temporarily set its `status` to `"listed"`, check it looks right, then set it back to `"proposed"`.

### Step 4: Submit a Pull Request

1. Commit your changes:
   ```bash
   git add src/data/atlas.json
   git commit -m "Add [Service Name] to [Category]"
   ```
2. Push to your forked repository:
   ```bash
   git push origin main
   ```
3. Go to the [original repository](https://github.com/northwindlabs/ai-atlas) and click "New Pull Request".
4. Select your fork and review your changes.
5. Click "Create Pull Request" and provide a clear description of your addition.

## Guidelines for Adding Services

When adding a new service, please ensure it meets the following criteria:

- **European Focus**: The service should be developed by a company headquartered in Europe.
- **Active Service**: The service should be currently active and accessible.
- **Generative AI Component**: The service should have an innovative generative AI solution as a significant part of its offering.
- **Accurate Description**: Provide a clear, concise description of what the service does (max 150 characters).
- **Appropriate Category**: Place the service in the most relevant category.
- **Valid Link**: Ensure the link to the service works and points to the official website.
- **Correct Country Flag**: Use the correct country flag emoji for the company's headquarters.
- **Sources, not guesses**: Hosting, legal entity and AI provider come from the company's own documents. If you can't find them, leave them as "not found yet".

## Adding a New Category

If you believe a new category is needed:

1. Open an issue first to discuss the proposed category.
2. Once approved, add the category key and name to `categories` in `src/data/atlas.json`.

## Code Style

We use Prettier and ESLint for code quality and formatting. Before submitting a PR:

1. Install dependencies: `npm install`
2. Format your code: `npm run format` (this will run Prettier)
3. Check for linting issues: `npm run lint` (this will run ESLint)

The project uses standard Prettier configuration with:

- Single quotes for JavaScript strings
- Double quotes for JSX attributes (HTML convention)
- Semicolons
- 2 spaces indentation
- ES5 trailing commas
- Spaces in object literals
- Parentheses around arrow function parameters

You can check our formatting rules in `.prettierrc` and ESLint configuration in `.eslintrc.json`.

### VS Code Setup

1. Install the Prettier extension
2. Enable "Format On Save" in VS Code settings
3. Set Prettier as the default formatter

You can also set up your editor to format on save using the project's Prettier configuration.

## Pull Request Process

1. Ensure your code follows our guidelines.
2. Update documentation if necessary.
3. Your pull request will be reviewed by maintainers.
4. Address any requested changes.
5. Once approved, your changes will be merged.

## Questions?

If you have any questions or need help, please open an issue or reach out to the maintainers.

Thank you for contributing to AI Atlas! 🇪🇺
