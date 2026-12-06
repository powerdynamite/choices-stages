import * as React from "react";
import { webLightTheme } from "@fluentui/react-components";
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { ChoicesStages as ChoicesStagesView, Layout } from "./ChoicesStages";
import { buildStages, parseValueList, RawOption } from "./stages";

export class ChoicesStages implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged: () => void;
    private value: number | null = null;

    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void): void {
        this.notifyOutputChanged = notifyOutputChanged;
    }

    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        const p = context.parameters;
        const field = p.Choice;
        this.value = field.raw ?? null;
        const meta = field.attributes as ComponentFramework.PropertyHelper.FieldPropertyMetadata.OptionSetMetadata | undefined;
        const layout = (["steps", "buttons", "list"] as const).find((l) => l === p.layout.raw) ?? "steps";

        return React.createElement(ChoicesStagesView, {
            stages: buildStages(meta?.Options as RawOption[] | undefined, parseValueList(p.hiddenValues.raw), this.value),
            value: this.value,
            layout: layout as Layout,
            progress: p.progress.raw !== "no",
            useColors: p.useColors.raw === "yes",
            label: meta?.DisplayName ?? "",
            disabled: context.mode.isControlDisabled || field.security?.editable === false,
            masked: field.security?.readable === false,
            theme: context.fluentDesignLanguage?.tokenTheme ?? webLightTheme,
            onChange: (v: number) => {
                this.value = v;
                this.notifyOutputChanged();
            },
        });
    }

    public getOutputs(): IOutputs {
        return { Choice: this.value ?? undefined };
    }

    public destroy(): void {
        // Nothing to clean up: the platform unmounts the React tree.
    }
}
