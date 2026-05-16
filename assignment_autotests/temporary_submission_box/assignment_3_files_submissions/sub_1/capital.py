import sys
import re

def process_file(input_file):
    # Initialize strings to hold lowercase and uppercase letters
    lowercase_letters = ""
    uppercase_letters = ""

    try:
        with open(input_file, 'r') as file:
            # Read each line in the input file
            for line in file:
                # Remove whitespace and special characters
                cleaned_line = re.sub(r'[^a-zA-Z]', '', line)
                
                # Separate lowercase and uppercase letters
                for char in cleaned_line:
                    if char.islower():
                        lowercase_letters += char
                    elif char.isupper():
                        uppercase_letters += char
                        
        # Write the lowercase letters to lowercase.txt
        with open("lowercase.txt", "w") as lowercase_file:
            lowercase_file.write(lowercase_letters)
        
        # Write the uppercase letters to uppercase.txt
        with open("uppercase.txt", "w") as uppercase_file:
            uppercase_file.write(uppercase_letters)
            
    
    except FileNotFoundError:
        print(f"Error: The file '{input_file}' was not found.")
    except Exception as e:
        print(f"An error occurred: {e}")

# Ensure correct usage
if len(sys.argv) != 2:
    print("Usage: python capital.py <input_file>")
else:
    # Run the function with the provided input file argument
    process_file(sys.argv[1])
