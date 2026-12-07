export default function GlassPanel({
  children,
  variant = "primary",
  className = "",
  as: Element = "section",
  ...props
}) {
  const variants = {
    primary: "glass-primary",
    secondary: "glass-secondary",
    floating: "glass-floating",
    solid: "surface-solid",
  };

  return (
    <Element
      className={`${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
