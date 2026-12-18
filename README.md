# test

This folder holds small, separate web projects. Each subfolder is one project and has its own `README.md`.

## Projects

| Folder | Project | What it is | Read more |
| --- | --- | --- | --- |
| [`docs/`](docs/) | One heart · 200 tongues | A web page that says "I love you" in 200 languages. Each phrase blooms into a flower on a canvas. Plain HTML, CSS, and JavaScript. | [docs/README.md](docs/README.md) |
| [`google calendar/`](google%20calendar/) | Petal — Pink Google Calendar | A Microsoft Edge extension that gives Google Calendar a soft pink theme. It has light, dark, and auto modes, plus three pink shades. | [google calendar/README.md](google%20calendar/README.md) |

## How this folder is organized

```text
test/
├── README.md                  This file: a short list of all projects.
├── docs/
│   ├── README.md              Details for that project.
│   └── ...                    Project files.
└── google calendar/
    ├── README.md              Details for that project.
    └── ...                    Project files.
```

Each project is self-contained. There is no shared build step. Run or install each project in the way its own README says.

## Adding another project

1. Make a new folder with a short name.
2. Add a `README.md` inside that folder. Explain what the project is, how to run it, and what its files do.
3. Add a row to the **Projects** table above.
4. Add the new folder to the tree in **How this folder is organized**.

More projects can be added the same way. This root README only lists projects. Each subfolder README holds the full details.
