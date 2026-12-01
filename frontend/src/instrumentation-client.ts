// ColorZilla can inject this attribute before React hydrates the server HTML.
// This entry runs before hydration; leave application attributes untouched.
document.body?.removeAttribute('cz-shortcut-listen');
