package main

/*
#include <stdlib.h>
*/
import "C"
import (
	"log"

	md "github.com/tomkosm/html-to-markdown"
	"github.com/tomkosm/html-to-markdown/plugin"
)

//export convert
func convert(rawHtml *C.char, domain *C.char) *C.char {
	input := C.GoString(rawHtml)
	converter := md.NewConverter("", true, nil)
	converter.Use(plugin.GitHubFlavored())

	markdown, err := converter.ConvertString(input)
	if err != nil {
		log.Fatal(err)
	}

	cStr := C.CString(markdown)
	return cStr
}

func main() {

}
