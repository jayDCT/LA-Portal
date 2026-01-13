export function Button ({
    text = "Submit",
    onClick,
    type = "button",
    variant = "primary",
  }) {
    const styles = {
      primary: "bg-black text-white hover:bg-gray-800",
      secondary: "bg-gray-200 text-black hover:bg-gray-300",
    }
  
    return (
      <button
        type={type}
        onClick={onClick}
        className={`px-5 py-2 rounded-lg font-medium transition ${styles[variant]}`}
      >
        {text}
      </button>
    )
  }
  