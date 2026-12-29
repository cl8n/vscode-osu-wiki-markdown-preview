import type MarkdownIt from 'markdown-it';
import containerPlugin from 'markdown-it-container';

const alertRegex = /^alert-(caution|note|notice|tip|warning)$/;

function getAlertType(params: string): string | undefined {
	// Same normalization as osu-web's StyleBlock/StartParser
	const className = params.replace(/^[ :]+|[ :]+$/g, '').replaceAll(' ', '-').toLowerCase();

	return className.match(alertRegex)?.[1];
}

const osuAlert: MarkdownIt.Core.RuleCore = (state) => {
	let depth = 0;

	for (const token of state.tokens) {
		if (token.type === 'container_alert_open') {
			depth++;
			token.attrJoin('class', `osu-md__alert osu-md__alert--${getAlertType(token.info)}`);
		} else if (token.type === 'container_alert_close') {
			depth--;
		} else if (depth > 0 && token.type === 'inline') {
			// osu-web renders soft breaks as <br>, and the alert styles depend on it
			for (const child of token.children ?? []) {
				if (child.type === 'softbreak') {
					child.type = 'hardbreak';
				}
			}
		}
	}
};

const osuAlertPlugin: MarkdownIt.PluginSimple = (md) => {
	md.use(containerPlugin, 'alert', {
		render: (tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options),
		validate: (params) => getAlertType(params) != null,
	} as containerPlugin.ContainerOpts);

	md.core.ruler.push('osu_alert', osuAlert);
};
export default osuAlertPlugin;
