const variants = {
  primary: 'action-button action-primary',
  secondary: 'action-button action-secondary',
  overlay: 'overlay-button',
}

function Button({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button
      className={`${variants[variant]} ${className}`.trim()}
      type="button"
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
