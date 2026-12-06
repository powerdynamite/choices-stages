# Choices Stages

> **Credits:** This control is a revamp of [Choices Stages](https://github.com/shaheerahmadch/choices-stages) by **[Shaheer Ahmad](https://github.com/shaheerahmadch)**. The idea of showing a choice field as clickable stages, with the current one highlighted, is Shaheer's. This version rebuilds it on Fluent UI v9 and adds the features below. See [ORIGIN.md](ORIGIN.md).

Shows a choice (option set) field as stages to click: numbered steps with progress, a row of buttons, or a list. Good for status, stage or priority fields where seeing all the options at once beats opening a dropdown.

![Preview](docs/preview.png)

## Works with
- [x] Model-driven apps
- [ ] Canvas apps (not tested; the stages come from Dataverse column metadata)
- [ ] Power Pages (not tested)

## What's new compared with the original

| | Original (v1.0.0) | Revamp (v2.0.0) |
|---|---|---|
| Look | Plain HTML list with fixed grey and blue CSS | Fluent UI v9 tokens: the same colours, fonts and focus rings as modern Power Apps |
| Theme | Fixed | Follows the app's modern theme |
| Layouts | Vertical list | **Steps** with progress, **Buttons** (segmented) or **List** |
| Progress | No | Stages before the current one are marked done (switchable) |
| Option colours | No | Optional: the current stage takes its colour from the column definition |
| Hide options | No | Hide options by value (a hidden option still shows while it's the value) |
| Read-only | Still clickable on read-only forms | Disabled on read-only forms, for inactive records and without edit rights |
| Field security | Not handled | Masked (****) when the user can't read the field |
| Keyboard and screen readers | Mouse only | A radio group: Tab to it, arrow keys, Home and End to move; announced with the field's name |
| Title | Repeated the field name above the list | Left to the form's own label |

## Install
1. Download `ChoicesStages_managed.zip` from the latest release.
2. In [make.powerapps.com](https://make.powerapps.com): **Solutions → Import solution**, then pick the zip.

To build it yourself, see [Build](#build).

## Set up
1. Open the form in the form designer and select a **choice** field. The stages follow the order of the options in the column.
2. **Components → + Component → Choices Stages**.
3. Pick a **Layout** and the other options if you like.
4. Save and publish.

Tips:
- Steps and Buttons suit 3 to 7 stages. With more, use List or the standard dropdown.
- To use **option colours**, set a colour on each option of the column in [make.powerapps.com](https://make.powerapps.com).
- Use **Hidden options** for values you don't want people to pick by hand, such as *Cancelled*.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| Choice field (`Choice`) | Choice | | The field to show (required) |
| Layout | Steps / Buttons / List | Steps | *List* looks like the original |
| Show progress | Yes / No | Yes | In Steps, mark the stages before the current one as done |
| Use option colours | Yes / No | No | Colour the current stage with its option colour, with readable black or white text |
| Hidden options | Text | | Option values not to show, e.g. `4, 5` |

## Upgrading from the original
This is a **separate control** (namespace `PcfRevamp`), so it can be installed next to the original.
1. Import this solution.
2. On each form, open the field's **Components**, add **Choices Stages** and pick **List** if you want the original look.
3. Remove the old control from the field, save and publish.
4. When no form uses the old control, you can delete the original solution.

## Build

Needs Node.js 18 or later. To package a solution you also need the [Power Platform CLI](https://learn.microsoft.com/power-platform/developer/cli/introduction).

```bash
npm install
npm run build      # build the control
npm start          # open the test harness at http://localhost:8181
npm test           # unit tests for stages, progress, keyboard moves and colours
```

Package a solution:
```bash
pac solution init --publisher-name PcfRevamp --publisher-prefix pcfr --outputDirectory solution
cd solution
pac solution add-reference --path ..
dotnet build -c Release   # bin/Release/solution.zip (managed: set SolutionPackageType to Managed in the .cdsproj)
```

## Changelog
- **2.0.0**: Fluent UI v9 revamp: steps and buttons layouts, progress, option colours, hidden options, read-only and field security, keyboard and screen reader support.
- 1.0.0: original control by Shaheer Ahmad.

## License
MIT. Original © 2023 Shaheer Ahmad. Revamp © 2026 PCF Revamp contributors. See [LICENSE](LICENSE).
