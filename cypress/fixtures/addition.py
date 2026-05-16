import sys

def main():
    # Check if two numbers are provided as arguments
    if len(sys.argv) != 3:
        print("Usage: python3 addition.py <num1> <num2>")
        return
    
    # Convert arguments to integers
    try:
        num1 = int(sys.argv[1])
        num2 = int(sys.argv[2])
    except ValueError:
        print("Please provide two integers.")
        return

    # Calculate the sum
    result = num1 + num2

    # Print the result
    print(result)

if __name__ == "__main__":
    main()