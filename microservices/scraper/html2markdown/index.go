package main

/*
#include <stdlib.h>
*/
import "C"
import (
	"log"

	htmltomarkdown "github.com/JohannesKaufmann/html-to-markdown/v2"
	"github.com/JohannesKaufmann/html-to-markdown/v2/converter"
)

//export convert
func convert(rawHtml *C.char, domain *C.char) *C.char {
	input := C.GoString(rawHtml)

	markdown, err := htmltomarkdown.ConvertString(input, converter.WithDomain(C.GoString(domain)))
	if err != nil {
		log.Fatal(err)
	}

	cStr := C.CString(markdown)
	return cStr
}

func main() {

}
