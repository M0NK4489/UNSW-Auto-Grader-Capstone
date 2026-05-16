import sys
from support import process_file

# Ensure correct usage
if len(sys.argv) != 2:
    print("Usage: python capital.py <input_file>")
else:
    # Run the function with the provided input file argument
    process_file(sys.argv[1])