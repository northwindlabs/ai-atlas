# 🇪🇺 AI Atlas

![AI Atlas Banner](public/europe-logo.svg)

## 🌍 About

AI Atlas is a comprehensive directory of European AI services and tools. Our mission is to showcase the vibrant European AI ecosystem and help users discover innovative AI solutions developed in Europe.

**🔗 [Visit AI Atlas](https://aiatlas.eu)**

## ✨ Features

- Curated collection of European AI services
- Focus on innovative generative AI solutions
- Shows who owns each service, where its data is hosted and which AI models it uses, with links to the company's own documents
- Categorized by functionality (Chat, Coding, Meetings, Voice, etc.)
- Country flags indicating company headquarters
- Clean, responsive UI for easy browsing
- Open-source and community-driven

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository

   ```bash
   git clone https://github.com/northwindlabs/ai-atlas.git
   cd aiatlas
   ```

2. Install dependencies

   ```bash
   npm install
   ```

3. Run the development server

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### Adding a New AI Service

1. Fork the repository
2. Add an entry with `"status": "proposed"` to the `items` list in `src/data/atlas.json`. [CONTRIBUTING.md](CONTRIBUTING.md) has the template and what each field means.
3. Only fill in hosting, legal entity and AI provider from the company's own documents (privacy policy, DPA, subprocessor list, terms), and add those pages to `sources`. Leave anything you can't find as "not found yet".
4. Run `npm run check:data` to validate the file
5. Submit a pull request. A maintainer reviews it and sets the service to `listed`.

Prefer not to edit JSON? [Suggest a service in an issue](https://github.com/northwindlabs/ai-atlas/issues/new/choose) instead.

### Guidelines for Adding Services

- **European Focus**: The service should be developed by a company headquartered in Europe\*.
- **Active Service**: The service should be currently active, usable and accessible (not just a waitlist)
- **Generative AI Component**: The service should have an innovative generative AI solution as a significant part of its offering
- **Accurate Description**: Provide a clear, concise description of what the service does. Mention at least one AI feature to make it clear why they are in the list. Try to keep the description short.
- **Appropriate Category**: Place the service in the most relevant category

If you're unsure about which category to use or need to suggest a new one, please open an issue for discussion.

\*If the company has its headquarters in Europe but is registered somewhere else, please add separate hq and legal attributes (look at Lovable in the list as an example)

### Other Contributions

- Improve the UI/UX
- Fix bugs or issues
- Enhance documentation
- Add new features

1. Please create an issue first describing your proposed changes if they fall into the 'other contributions' category.
2. Include mockups, photos or sketches if possible
3. Wait for discussion and approval before submitting a PR
4. For minor fixes (typos, small CSS adjustments), PRs can be submitted directly

This helps us collaborate effectively and ensures your time is well spent.

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgements

- All the amazing European AI companies and services
- The open-source community
- [Next.js](https://nextjs.org/) for the framework
- [Tailwind CSS](https://tailwindcss.com/) for styling

---

Made with ❤️ in Europe 🇪🇺
