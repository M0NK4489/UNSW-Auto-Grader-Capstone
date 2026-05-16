import sys

def open_and_print_arg1():
    # Ensure an argument (the file) is passed
    if len(sys.argv) < 2:
        print("Error: No file argument provided.")
        return
    
    # Get the first argument (input.txt)
    arg1 = sys.argv[1]
    
    # Open the file and read its contents
    try:
        with open(arg1, 'r') as file:
            # Optionally read or process the file contents here
            content = file.read()  # Just reading the content for now
            print("File content:", content)  # You can remove this if you don't need to print content
    
    except FileNotFoundError:
        print(f"Error: The file '{arg1}' was not found.")
        return
    
    # Print the formatted argument
    print(f"?{arg1}")

# Run the function if the script is executed
if __name__ == "__main__":
    open_and_print_arg1()
