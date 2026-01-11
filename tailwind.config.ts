import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				sans: ['Noto Sans KR', 'sans-serif'],
			},
			backgroundImage: {
				'gradient-warm': 'var(--gradient-warm)',
				'gradient-reverse': 'var(--gradient-reverse)',
				'gradient-subtle': 'var(--gradient-subtle)',
				'gradient-green': 'var(--gradient-green)',
				'gradient-green-subtle': 'var(--gradient-green-subtle)',
			},
			boxShadow: {
				'soft': 'var(--shadow-soft)',
				'card': 'var(--shadow-card)',
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				'warm-beige': 'hsl(var(--warm-beige))',
        'muted-beige': 'hsl(var(--muted-beige))',
        'light-beige': 'hsl(var(--light-beige))',
        'soft-beige': 'hsl(var(--soft-beige))',
        'soft-yellow': 'hsl(var(--soft-yellow))',
        'light-gray': 'hsl(var(--light-gray))',
        'light-brown': 'hsl(var(--light-brown))',
        'warm-brown': 'hsl(var(--warm-brown))',
        'pale-yellow': 'hsl(var(--pale-yellow))',
        'cream-yellow': 'hsl(var(--cream-yellow))',
        'light-lime': 'hsl(var(--light-lime))',
        'soft-lime': 'hsl(var(--soft-lime))',
        'cute-yellow': 'hsl(var(--cute-yellow))',
        'cute-beige': 'hsl(var(--cute-beige))',
        'light-green': 'hsl(var(--light-green))',
        'soft-green': 'hsl(var(--soft-green))',
        'mint-green': 'hsl(var(--mint-green))',
        'sage-green': 'hsl(var(--sage-green))',
        'light-sky': 'hsl(var(--light-sky))',
        'forest-green': 'hsl(var(--forest-green))',
				'welcome-background': 'hsl(var(--welcome-background))',
				'welcome-foreground': 'hsl(var(--welcome-foreground))',
				'welcome-card': 'hsl(var(--welcome-card))',
				'welcome-card-foreground': 'hsl(var(--welcome-card-foreground))',
				'welcome-popover': 'hsl(var(--welcome-popover))',
				'welcome-popover-foreground': 'hsl(var(--welcome-popover-foreground))',
				'welcome-primary': 'hsl(var(--welcome-primary))',
				'welcome-primary-foreground': 'hsl(var(--welcome-primary-foreground))',
				'welcome-secondary': 'hsl(var(--welcome-secondary))',
				'welcome-secondary-foreground': 'hsl(var(--welcome-secondary-foreground))',
				'welcome-muted': 'hsl(var(--welcome-muted))',
				'welcome-muted-foreground': 'hsl(var(--welcome-muted-foreground))',
				'welcome-accent': 'hsl(var(--welcome-accent))',
				'welcome-accent-foreground': 'hsl(var(--welcome-accent-foreground))',
				'welcome-destructive': 'hsl(var(--welcome-destructive))',
				'welcome-destructive-foreground': 'hsl(var(--welcome-destructive-foreground))',
				'welcome-border': 'hsl(var(--welcome-border))',
				'welcome-input': 'hsl(var(--welcome-input))',
				'welcome-ring': 'hsl(var(--welcome-ring))',
				'emailver-background': 'hsl(var(--emailver-background))',
				'emailver-primary': 'hsl(var(--emailver-primary))',
				'emailver-primary-foreground': 'hsl(var(--emailver-primary-foreground))',
				'emailver-primary-glow': 'hsl(var(--emailver-primary-glow))',
				'emailver-ring': 'hsl(var(--emailver-ring))',
				'emailver-gradient-primary': 'hsl(var(--emailver-gradient-primary))',
				'emailver-gradient-bg': 'hsl(var(--emailver-gradient-bg))',
				'emailver-shadow-elegant': 'hsl(var(--emailver-shadow-elegant))',
				'emailver-shadow-card': 'hsl(var(--emailver-shadow-card))',
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
