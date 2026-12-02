import PropTypes from 'prop-types';

// Surface blanche bordée : regroupe un formulaire ou un élément de liste.
const Card = ({ as: Component = 'div', children, className = '', ...props }) => (
  <Component className={`rounded-card border border-solid border-line bg-surface p-5 ${className}`.trim()} {...props}>
    {children}
  </Component>
);

Card.propTypes = {
  as: PropTypes.elementType,
  children: PropTypes.node,
  className: PropTypes.string
};

export default Card;
