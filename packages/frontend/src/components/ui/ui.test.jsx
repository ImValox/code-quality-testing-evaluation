import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter } from 'react-router-dom';

import Alert from './Alert';
import Button, { buttonClasses } from './Button';
import Card from './Card';
import Input from './Input';
import Select from './Select';

describe('Button', () => {
  it('is a non-submitting primary button by default', async () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Save</Button>);

    const button = screen.getByRole('button', { name: 'Save' });
    await userEvent.click(button);

    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('bg-brand', 'text-on-brand');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['secondary', 'bg-surface'],
    ['danger', 'bg-danger']
  ])('applies the %s variant', (variant, expectedClass) => {
    render(<Button variant={variant}>Action</Button>);

    expect(screen.getByRole('button')).toHaveClass(expectedClass);
  });

  it('can submit a form and keeps extra classes', () => {
    render(
      <Button className="flex-1" type="submit">
        Send
      </Button>
    );

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
    expect(screen.getByRole('button')).toHaveClass('flex-1', 'bg-brand');
  });

  it('does not react to clicks when disabled', async () => {
    const onClick = jest.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>
    );

    await userEvent.click(screen.getByRole('button'));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('exposes its classes so a link can look like a button', () => {
    render(
      <MemoryRouter>
        <Link className={buttonClasses('primary')} to="/add-product">
          Add Product
        </Link>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Add Product' })).toHaveClass('bg-brand');
    expect(buttonClasses('danger', 'w-full')).toMatch(/bg-danger.* w-full$/);
  });
});

describe('Card', () => {
  it('renders a div by default and another element on demand', () => {
    render(
      <ul>
        <Card as="li" className="flex">
          Item
        </Card>
      </ul>
    );

    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('Item');
    expect(item).toHaveClass('rounded-card', 'bg-surface', 'flex');
  });

  it('renders a div when no element is given', () => {
    const { container } = render(<Card>Content</Card>);

    expect(container.firstChild.tagName).toBe('DIV');
  });
});

describe('Input', () => {
  it('is labelled and valid when there is no error', () => {
    render(<Input label="Price" />);

    const input = screen.getByLabelText('Price');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('links the error message to the field', () => {
    render(<Input error="Price must be positive" label="Price" />);

    const input = screen.getByLabelText('Price');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Price must be positive');
  });

  it('gives each field its own id', () => {
    render(
      <>
        <Input error="Required" label="First" />
        <Input error="Required" label="Second" />
      </>
    );

    expect(screen.getByLabelText('First').id).not.toBe(screen.getByLabelText('Second').id);
    expect(screen.getByLabelText('Second')).toHaveAccessibleDescription('Required');
  });

  it('can hide its label visually while keeping it accessible', () => {
    render(<Input hideLabel label="Search products" />);

    expect(screen.getByText('Search products')).toHaveClass('sr-only');
    expect(screen.getByRole('textbox', { name: 'Search products' })).toBeInTheDocument();
  });
});

describe('Select', () => {
  it('is labelled and passes its options through', async () => {
    const onChange = jest.fn();
    render(
      <Select label="Filter by stock" onChange={onChange}>
        <option value="">All</option>
        <option value="low">Low</option>
      </Select>
    );

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Filter by stock' }), 'low');

    expect(onChange).toHaveBeenCalled();
    expect(screen.getByText('Filter by stock')).not.toHaveClass('sr-only');
  });

  it('can hide its label visually', () => {
    render(
      <Select hideLabel label="Sort users">
        <option>Name</option>
      </Select>
    );

    expect(screen.getByText('Sort users')).toHaveClass('sr-only');
  });
});

describe('Alert', () => {
  it('announces its message', () => {
    render(<Alert>Failed to load products</Alert>);

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
  });
});
