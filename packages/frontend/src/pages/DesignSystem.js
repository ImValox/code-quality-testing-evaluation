import PropTypes from 'prop-types';

import StockMeter from '../components/StockMeter';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import tokens from '../design/tokens';

// Rôle de chaque couleur, affiché à côté de sa valeur.
const colorRoles = {
  brand: 'Main actions, available stock',
  danger: 'Destructive actions, errors',
  ink: 'Text and navigation',
  line: 'Dividers and field borders',
  nav: 'Navigation bar',
  'on-brand': 'Text on brand buttons',
  paper: 'Page background',
  surface: 'Cards and fields',
  warning: 'Low stock'
};

const swatches = Object.keys(tokens.themes.light).map((name) => ({
  dark: tokens.themes.dark[name],
  light: tokens.themes.light[name],
  name
}));

const typeScale = [
  { className: 'text-3xl font-bold tracking-tight', label: 'Heading 1, 30px bold' },
  { className: 'text-2xl font-bold tracking-tight', label: 'Heading 2, 24px bold' },
  { className: 'text-lg font-semibold', label: 'Heading 3, 18px semibold' },
  { className: 'text-base', label: 'Body, 16px regular' },
  { className: 'text-sm text-ink-muted', label: 'Small, 14px, muted' }
];

const Section = ({ children, title }) => (
  <section className="flex flex-col gap-4">
    <h2>{title}</h2>
    {children}
  </section>
);

Section.propTypes = {
  children: PropTypes.node.isRequired,
  title: PropTypes.string.isRequired
};

// Page de démonstration du design system : tokens et composants de base, dans leurs différents états.
const DesignSystem = () => (
  <div className="flex flex-col gap-10">
    <header className="flex flex-col gap-2">
      <h1>Design system</h1>
      <p className="max-w-prose text-ink-muted">
        The colors, type and components used across the product management app. Every text color meets the WCAG AA
        contrast ratio on the background it is used with, in the light and the dark theme.
      </p>
    </header>

    <Section title="Colors">
      <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4 p-0">
        {swatches.map(({ dark, light, name }) => (
          <li className="overflow-hidden rounded-card border border-solid border-line bg-surface" key={name}>
            <div
              className="h-16 border-0 border-b border-solid border-line"
              style={{ backgroundColor: `rgb(var(--color-${name}))` }}
            />
            <div className="p-3">
              <p className="font-semibold">{name}</p>
              <p className="text-sm tabular-nums text-ink-muted">
                Light {light}, dark {dark}
              </p>
              {colorRoles[name] && <p className="text-sm text-ink-muted">{colorRoles[name]}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>

    <Section title="Typography">
      <Card className="flex flex-col gap-3">
        {typeScale.map(({ className, label }) => (
          <p className={className} key={label}>
            {label}
          </p>
        ))}
        <p className="tabular-nums">Prices and stock use tabular figures: $1,249.00 and 0012</p>
      </Card>
    </Section>

    <Section title="Buttons">
      <Card className="flex flex-wrap gap-3">
        <Button>Save product</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="danger">Delete product</Button>
        <Button disabled>Saving…</Button>
      </Card>
    </Section>

    <Section title="Form fields">
      <Card className="grid gap-4 sm:grid-cols-2">
        <Input label="Product name" placeholder="Wireless keyboard" />
        <Input error="Price must be positive" label="Price" placeholder="0.00" type="number" />
        <Select label="Stock filter">
          <option>All stock</option>
          <option>Low stock</option>
        </Select>
        <Alert>The product could not be saved. Check your connection and try again.</Alert>
      </Card>
    </Section>

    <Section title="Cards and stock levels">
      <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5 p-0">
        {[
          { name: 'Wireless keyboard', price: 49.9, status: 'available', stock: 42 },
          { name: 'USB-C hub', price: 29, status: 'low', stock: 4 },
          { name: 'Webcam', price: 59.9, status: 'out', stock: 0 }
        ].map((product) => (
          <Card as="li" className="flex flex-col gap-2" key={product.name}>
            <h3>{product.name}</h3>
            <p className="tabular-nums text-ink-muted">Price: ${product.price}</p>
            <StockMeter status={product.status} stock={product.stock} />
          </Card>
        ))}
      </ul>
    </Section>
  </div>
);

export default DesignSystem;
