package com.business.cosmy;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CosmyApplication {

	public static void main(String[] args) {
		SpringApplication.run(CosmyApplication.class, args);
	}

	// CommandLineRunner commandLineRunner(AuthenRepository authenRepository){
	// 	return args ->{
	// 		authenRepository.findall
	// 	};
	// }
}
