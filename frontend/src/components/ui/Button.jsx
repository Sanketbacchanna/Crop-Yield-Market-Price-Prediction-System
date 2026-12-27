function Button({
  variant = "primary",
  icon: Icon,
  className = "",
  children,
  type = "button",
  ...props
}) {
  return (
    <button
      className={`ui-button ui-button-${variant} ${className}`.trim()}
      type={type}
      {...props}
    >
      {children}
      {Icon && <Icon aria-hidden="true" size={12.75} strokeWidth={1.8} />}
    </button>
  );
}

export default Button;
