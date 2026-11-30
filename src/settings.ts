import { App, Platform, PluginSettingTab, Setting } from "obsidian";
import type SmartFoldersPlugin from "./main";

export interface SmartFoldersSettings {
	/** Open the folder page when a folder is clicked in the file explorer. */
	openOnFolderClick: boolean;
	/** Only Cmd-click (Ctrl-click on Windows/Linux) opens the folder page; a plain click just expands/collapses. */
	folderClickRequiresMod: boolean;
	/** Open the folder page in the right sidebar instead of the main (note) area. */
	openInRightSidebar: boolean;
	/** If a folder's page is already open in some tab, focus that tab instead of opening another. */
	focusExistingPage: boolean;
	/** Edit folder properties as raw YAML instead of with Obsidian's native properties editor. */
	rawYamlProperties: boolean;
	/** Folder property names, values and tags appear in Obsidian's suggestions (notes and folders). */
	folderPropertySuggestions: boolean;
	/** [[Folder name]] links: autocomplete, normal link styling, click opens the folder page, graph nodes. */
	folderLinks: boolean;
	/** Graph view "Folders" filter toggle (global graph / local graph), like the native Tags toggle. */
	graphShowFolders: boolean;
	localGraphShowFolders: boolean;
}

export const DEFAULT_SETTINGS: SmartFoldersSettings = {
	openOnFolderClick: true,
	folderClickRequiresMod: false,
	openInRightSidebar: false,
	focusExistingPage: true,
	rawYamlProperties: false,
	folderPropertySuggestions: true,
	folderLinks: true,
	graphShowFolders: false,
	localGraphShowFolders: false,
};

export class SmartFoldersSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private readonly plugin: SmartFoldersPlugin,
	) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Open folder page on click")
			.setDesc("Clicking a folder in the file explorer opens its folder page (it still expands/collapses).")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.openOnFolderClick).onChange(async (value) => {
					this.plugin.settings.openOnFolderClick = value;
					await this.plugin.saveSettings();
					this.display();
				}),
			);

		if (this.plugin.settings.openOnFolderClick) {
			const mod = Platform.isMacOS ? "Cmd" : "Ctrl";
			new Setting(containerEl)
				.setName(`Only open with ${mod}-click`)
				.setDesc(`A plain click just expands/collapses the folder; hold ${mod} while clicking to open its page.`)
				.addToggle((toggle) =>
					toggle.setValue(this.plugin.settings.folderClickRequiresMod).onChange(async (value) => {
						this.plugin.settings.folderClickRequiresMod = value;
						await this.plugin.saveSettings();
					}),
				);
		}

		new Setting(containerEl)
			.setName("Open folder page in right sidebar")
			.setDesc("Off: opens in the main area, replacing the current tab. On: opens in the right sidebar, reusing one sidebar tab.")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.openInRightSidebar).onChange(async (value) => {
					this.plugin.settings.openInRightSidebar = value;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("Focus an already open folder page")
			.setDesc("If the folder's page is already open in a tab, switch to that tab instead of opening it again.")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.focusExistingPage).onChange(async (value) => {
					this.plugin.settings.focusExistingPage = value;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("Edit folder properties as raw YAML")
			.setDesc(
				"Off: the same properties editor as notes (property types, tag and value autofill). On: a plain YAML text box.",
			)
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.rawYamlProperties).onChange(async (value) => {
					this.plugin.settings.rawYamlProperties = value;
					await this.plugin.saveSettings();
					this.plugin.refreshFolderPages();
				}),
			);

		new Setting(containerEl)
			.setName("Suggest folder properties")
			.setDesc(
				"Property names, values and tags used on folders are suggested everywhere notes' are " +
					"(property editor, # tags, Tags view), even if no note uses them.",
			)
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.folderPropertySuggestions).onChange(async (value) => {
					this.plugin.settings.folderPropertySuggestions = value;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("Folder links")
			.setDesc(
				"Link to folders like notes: [[Folder name]], or [[Folder name/]] if a note has the same name. " +
					"Clicking opens the folder page. Adds a \"Folders\" toggle to the graph view's filters. " +
					"Reopen notes to update existing link styling.",
			)
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.folderLinks).onChange(async (value) => {
					this.plugin.settings.folderLinks = value;
					await this.plugin.saveSettings();
					this.plugin.graphFolders.refresh();
				}),
			);

		new Setting(containerEl).setName("Remove data").setHeading();
		new Setting(containerEl)
			.setName("Remove all Smart Folders data")
			.setDesc(
				"Moves every folder's hidden .osf folder (properties and folder templates) to the trash, " +
					"e.g. before uninstalling or moving to another app. You'll see the list and confirm first.",
			)
			.addButton((button) =>
				button
					.setButtonText("Remove…")
					.setWarning()
					.onClick(() => void this.plugin.removeAllData()),
			);
	}
}
